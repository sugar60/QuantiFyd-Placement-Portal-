import { useEffect, useState } from "react";
import {
  FileCheck,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Search,
  X,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const API_BASE = "http://localhost:5000";

export default function FacultyDocuments() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Document viewer modal
  const [viewingDoc, setViewingDoc] = useState(null);
  const [docUrl, setDocUrl] = useState(null);
  const [docMime, setDocMime] = useState("");
  const [loadingFile, setLoadingFile] = useState(false);

  const fetchDocs = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/faculty/documents`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.documents) {
        setDocuments(data.documents);
      } else {
        setErrorMsg(data.message || "Failed to load documents");
      }
    } catch (err) {
      console.error("Fetch documents error:", err);
      setErrorMsg("Network error while loading documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleViewFile = async (doc) => {
    if (!doc.file_path) {
      setErrorMsg("This document has not been uploaded yet");
      return;
    }

    try {
      setLoadingFile(true);
      setErrorMsg("");
      setViewingDoc(doc);
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${API_BASE}/api/faculty/documents/${doc.id}/file`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to load document file");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      setDocUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setDocMime(blob.type || "");
    } catch (err) {
      console.error("View document file error:", err);
      setErrorMsg(err.message || "Unable to preview document");
      setViewingDoc(null);
    } finally {
      setLoadingFile(false);
    }
  };

  const closeViewer = () => {
    if (docUrl) URL.revokeObjectURL(docUrl);
    setDocUrl(null);
    setDocMime("");
    setViewingDoc(null);
  };

  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";
  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";
  const modalBg = isDark
    ? "bg-slate-900 border border-slate-700 text-slate-100"
    : "bg-white border border-slate-200 text-slate-800";
  const inputCls = isDark
    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-sky-500"
    : "bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-slate-600";

  const filtered = documents.filter((d) => {
    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "pending"
          ? d.status === "uploaded" || d.status === "under_review"
          : d.status === statusFilter;

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      d.student_name?.toLowerCase().includes(q) ||
      d.student_email?.toLowerCase().includes(q) ||
      d.document_type?.toLowerCase().includes(q) ||
      d.file_name?.toLowerCase().includes(q);

    return matchesStatus && matchesSearch;
  });

  const renderStatusBadge = (status) => {
    if (status === "verified") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300 dark:border dark:border-sky-800">
          <CheckCircle size={13} />
          Verified
        </span>
      );
    }
    if (status === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 dark:border dark:border-rose-800">
          <XCircle size={13} />
          Rejected
        </span>
      );
    }
    if (status === "under_review") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 dark:border dark:border-amber-800">
          <Clock size={13} />
          Under Review
        </span>
      );
    }
    if (status === "required") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
          Not Uploaded
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 dark:border dark:border-amber-800">
        <Clock size={13} />
        Pending Review
      </span>
    );
  };

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${textHead}`}>
            Student Documents
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            View uploaded student certificates, PRDM credentials, and
            verification status.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold self-start sm:self-auto">
          {["all", "pending", "verified", "rejected"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg capitalize transition cursor-pointer ${
                statusFilter === s
                  ? "bg-sky-600 text-white shadow-xs"
                  : isDark
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Error banner */}
      {errorMsg && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl text-xs font-medium bg-rose-500/15 text-rose-500 border border-rose-500/30">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Search */}
      <div className="relative w-full sm:w-80">
        <Search
          size={17}
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
        />
        <input
          type="text"
          placeholder="Search student, type, or file..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`w-full pl-10 pr-4 py-2 text-sm rounded-xl border outline-none transition ${inputCls}`}
        />
      </div>

      {/* Table */}
      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        {loading ? (
          <div className="text-center py-16">
            <LoaderCircle
              size={28}
              className="mx-auto mb-2 animate-spin text-sky-500"
            />
            <p className={`text-sm ${textSub}`}>Loading student documents...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <FileCheck size={36} className="mx-auto mb-2 text-slate-400" />
            <p className={`text-sm font-medium ${textHead}`}>
              No documents found
            </p>
            <p className={`text-xs mt-1 ${textSub}`}>
              No records match the selected filter or search query.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className={`text-xs uppercase font-semibold border-b ${
                  isDark
                    ? "bg-slate-800/80 border-slate-700 text-slate-300"
                    : "bg-slate-50 border-slate-100 text-slate-600"
                }`}
              >
                <tr>
                  <th className="py-3.5 px-5">Student</th>
                  <th className="py-3.5 px-5">Document</th>
                  <th className="py-3.5 px-5">Type</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Preview</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  isDark ? "divide-slate-700" : "divide-slate-100"
                }`}
              >
                {filtered.map((d) => {
                  const hasFile = Boolean(d.file_path);

                  return (
                    <tr
                      key={d.id}
                      className={`transition-colors ${
                        isDark
                          ? "hover:bg-slate-700/30"
                          : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <div>
                          <p className={`font-semibold ${textHead}`}>
                            {d.student_name}
                          </p>
                          <p className={`text-xs ${textSub}`}>
                            {d.student_email}
                          </p>
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        <span className={`font-medium ${textHead}`}>
                          {d.file_name || "Not Uploaded"}
                        </span>
                        {d.status === "rejected" && d.rejection_reason && (
                          <p className="text-xs text-rose-500 mt-1">
                            Reason: {d.rejection_reason}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-5">
                        <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 capitalize">
                          {d.document_type || "Certificate"}
                        </span>
                      </td>

                      <td className="py-3.5 px-5">
                        {renderStatusBadge(d.status)}
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        {hasFile ? (
                          <button
                            type="button"
                            onClick={() => handleViewFile(d)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white transition cursor-pointer"
                          >
                            <Eye size={14} />
                            <span>View</span>
                          </button>
                        ) : (
                          <span className={`text-xs ${textSub}`}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Document Preview Modal */}
      {viewingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div
            className={`w-full max-w-4xl h-[85vh] flex flex-col rounded-2xl shadow-xl overflow-hidden ${modalBg}`}
          >
            <div
              className={`flex items-center justify-between px-5 py-3.5 border-b ${
                isDark ? "border-slate-700" : "border-slate-200"
              }`}
            >
              <div>
                <h2 className="text-base font-bold">
                  {viewingDoc.file_name || viewingDoc.document_type}
                </h2>
                <p className={`text-xs ${textSub}`}>
                  {viewingDoc.student_name} • {viewingDoc.document_type}
                </p>
              </div>
              <button
                onClick={closeViewer}
                className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 bg-slate-950/10 dark:bg-slate-950 flex items-center justify-center overflow-auto p-4">
              {loadingFile ? (
                <LoaderCircle className="animate-spin text-sky-500" size={30} />
              ) : docUrl ? (
                docMime.startsWith("image/") ? (
                  <img
                    src={docUrl}
                    alt={viewingDoc.file_name}
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                ) : (
                  <iframe
                    src={docUrl}
                    title={viewingDoc.file_name || "Document Preview"}
                    className="w-full h-full rounded-lg bg-white"
                  />
                )
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
