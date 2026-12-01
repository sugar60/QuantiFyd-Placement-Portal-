import { useEffect, useState } from "react";
import {
  FileCheck2,
  Search,
  CheckCircle2,
  Eye,
  LoaderCircle,
  X,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const API_BASE = "http://localhost:5000";

export default function PlacementCredentials() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Preview modal
  const [viewingDoc, setViewingDoc] = useState(null);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/api/placement/documents`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.documents) {
          setDocs(data.documents);
        }
      } catch (err) {
        console.error("Fetch placement docs error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDocs();
  }, []);

  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";
  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";
  const modalBg = isDark
    ? "bg-slate-900 border border-slate-700 text-slate-100"
    : "bg-white border border-slate-200 text-slate-800";

  const filtered = docs.filter(
    (d) =>
      d.student_name?.toLowerCase().includes(search.toLowerCase()) ||
      d.student_email?.toLowerCase().includes(search.toLowerCase()) ||
      d.document_name?.toLowerCase().includes(search.toLowerCase()) ||
      d.document_type?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${textHead}`}>
            Verified Candidate Credentials
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Audit trail of verified professional certifications, internships,
            and PRDM credentials.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={18}
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
          />
          <input
            type="text"
            placeholder="Search credential or student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 text-sm rounded-xl border outline-none transition ${
              isDark
                ? "bg-slate-800 border-slate-700 text-slate-100 focus:border-indigo-500"
                : "bg-white border-slate-200 text-slate-800 focus:border-indigo-600"
            }`}
          />
        </div>
      </div>

      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        {loading ? (
          <div className="text-center py-16">
            <LoaderCircle
              size={28}
              className="mx-auto mb-2 animate-spin text-indigo-500"
            />
            <p className={`text-sm ${textSub}`}>
              Loading verified credentials...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <FileCheck2 size={36} className="mx-auto mb-2 text-slate-400" />
            <p className={`text-sm font-medium ${textHead}`}>
              No verified credentials found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className={`text-xs uppercase font-semibold border-b ${
                  isDark
                    ? "bg-slate-750/70 border-slate-700 text-slate-300"
                    : "bg-slate-50 border-slate-100 text-slate-600"
                }`}
              >
                <tr>
                  <th className="py-3.5 px-5">Candidate</th>
                  <th className="py-3.5 px-5">Credential</th>
                  <th className="py-3.5 px-5">Category</th>
                  <th className="py-3.5 px-5">Verification Authority</th>
                  <th className="py-3.5 px-5 text-right">View Proof</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  isDark ? "divide-slate-700" : "divide-slate-100"
                }`}
              >
                {filtered.map((d) => (
                  <tr
                    key={d.id}
                    className={`transition-colors ${
                      isDark ? "hover:bg-slate-750/50" : "hover:bg-slate-50/80"
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      <div>
                        <p className={`font-semibold ${textHead}`}>
                          {d.student_name}
                        </p>
                        <p className={`text-xs ${textSub}`}>{d.student_email}</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-5 font-medium text-slate-800 dark:text-slate-100">
                      {d.document_name || "Certified Achievement"}
                    </td>

                    <td className="py-3.5 px-5">
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border dark:border-indigo-800">
                        {d.document_type || "Certificate"}
                      </span>
                    </td>

                    <td className="py-3.5 px-5">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={13} />
                        Faculty / DRO Approved
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      {d.file_url ? (
                        <button
                          type="button"
                          onClick={() => setViewingDoc(d)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-650 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                        >
                          <Eye size={13} />
                          <span>View Proof</span>
                        </button>
                      ) : (
                        <span className={`text-xs ${textSub}`}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Proof Viewer Modal */}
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
                  {viewingDoc.document_name || viewingDoc.document_type}
                </h2>
                <p className={`text-xs ${textSub}`}>
                  Candidate: {viewingDoc.student_name} ({viewingDoc.student_email})
                </p>
              </div>
              <button
                onClick={() => setViewingDoc(null)}
                className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 bg-slate-950/10 dark:bg-slate-950 flex items-center justify-center overflow-auto p-4">
              <iframe
                src={viewingDoc.file_url}
                title="Credential Proof"
                className="w-full h-full rounded-lg bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
