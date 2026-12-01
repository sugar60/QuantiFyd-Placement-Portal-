import { useEffect, useState } from "react";

import BackButton from "../../components/dashboard/BackButton";

import {
  Search,
  FileText,
  ChevronRight,
  X,
  CheckCircle2,
  AlertCircle,
  Info,
  LoaderCircle,
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";

export default function AdminDocuments() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [documents, setDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [selectedDocument, setSelectedDocument] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionError, setRejectionError] = useState("");

  const [viewingDocument, setViewingDocument] = useState(null);
  const [documentUrl, setDocumentUrl] = useState(null);
  const [loadingDocument, setLoadingDocument] = useState(false);

  const [documentPreview, setDocumentPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [toast, setToast] = useState(null);

  const getDocumentStatus = (status) => {
    if (status === "required") return "Not Uploaded";
    if (status === "under_review") return "Under Review";
    if (status === "uploaded") return "Pending Review";
    if (status === "verified") return "Verified";
    if (status === "rejected") return "Rejected";

    return status
      ? status.charAt(0).toUpperCase() + status.slice(1)
      : "Unknown";
  };

  const getStatusBadgeClass = (status) => {
    if (status === "required") {
      return isDark
        ? "bg-slate-700/60 text-slate-300 border-slate-600"
        : "bg-slate-100 text-slate-500 border-slate-200";
    }

    if (status === "verified") {
      return isDark
        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";
    }

    if (status === "rejected") {
      return isDark
        ? "bg-red-500/15 text-red-400 border-red-500/30"
        : "bg-red-50 text-red-700 border-red-200";
    }

    if (status === "under_review") {
      return isDark
        ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
        : "bg-amber-50 text-amber-700 border-amber-200";
    }

    return isDark
      ? "bg-blue-500/15 text-blue-400 border-blue-500/30"
      : "bg-blue-50 text-blue-700 border-blue-200";
  };

  const showToast = (message, type = "success") => {
    setToast({ message, type });

    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Fetch all uploaded student documents.
  useEffect(() => {
    const getDocuments = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/admin/documents",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch documents");
        }

        setDocuments(data.documents || []);
      } catch (error) {
        console.error("Documents error:", error);
        showToast(error.message || "Failed to load documents", "error");
      } finally {
        setLoading(false);
      }
    };

    getDocuments();
  }, []);

  // Load a small preview inside the review modal.
  const loadDocumentPreview = async (documentId) => {
    try {
      setLoadingPreview(true);

      if (documentPreview?.url) {
        URL.revokeObjectURL(documentPreview.url);
      }

      setDocumentPreview(null);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/documents/${documentId}/file`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to load document preview");
      }

      const blob = await response.blob();
      const previewUrl = URL.createObjectURL(blob);

      setDocumentPreview({
        url: previewUrl,
        type: blob.type,
      });
    } catch (error) {
      console.error("Document preview error:", error);

      showToast(error.message || "Failed to load document preview", "error");
    } finally {
      setLoadingPreview(false);
    }
  };

  // Open the complete document in the document viewer.
  const viewDocument = async (document) => {
    try {
      setLoadingDocument(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/documents/${document.id}/file`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to load document");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      setDocumentUrl((previousUrl) => {
        if (previousUrl) {
          URL.revokeObjectURL(previousUrl);
        }

        return url;
      });

      setViewingDocument(document);
    } catch (error) {
      console.error("View document error:", error);

      showToast(error.message || "Failed to load document", "error");
    } finally {
      setLoadingDocument(false);
    }
  };

  const closeDocumentViewer = () => {
    if (documentUrl) {
      URL.revokeObjectURL(documentUrl);
    }

    setDocumentUrl(null);
    setViewingDocument(null);
  };

  const closeReviewModal = () => {
    setSelectedDocument(null);
    setRejectionReason("");
    setRejectionError("");

    if (documentPreview?.url) {
      URL.revokeObjectURL(documentPreview.url);
    }

    setDocumentPreview(null);
  };

  // Update the document status through the existing admin API.
  const updateDocumentStatus = async (status) => {
    if (!selectedDocument) return;

    if (status === "rejected" && !rejectionReason.trim()) {
      setRejectionError("Please provide a rejection reason.");
      return;
    }

    try {
      setUpdatingStatus(true);
      setRejectionError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/documents/${selectedDocument.id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
            rejection_reason:
              status === "rejected" ? rejectionReason.trim() : null,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update document");
      }

      const updatedDocument = {
        ...selectedDocument,
        status,
        rejection_reason: status === "rejected" ? rejectionReason.trim() : null,
        verified_at: status === "verified" ? new Date().toISOString() : null,
      };

      setDocuments((previousDocuments) =>
        previousDocuments.map((document) =>
          document.id === selectedDocument.id ? updatedDocument : document,
        ),
      );

      setSelectedDocument(updatedDocument);
      setRejectionReason("");

      if (status === "verified") {
        showToast("Document verified successfully!", "success");
      } else if (status === "rejected") {
        showToast("Document rejected successfully.", "error");
      } else if (status === "under_review") {
        showToast("Document marked as Under Review.", "info");
      } else {
        showToast(data.message || "Status updated successfully.", "success");
      }
    } catch (error) {
      console.error("Update document error:", error);

      showToast(error.message || "Failed to update status", "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Search by student name, email, or document type.
  const filteredDocuments = documents.filter((document) => {
    const query = searchQuery.toLowerCase();

    const studentName = document.name?.toLowerCase().includes(query);

    const studentEmail = document.email?.toLowerCase().includes(query);

    const documentType = document.document_type?.toLowerCase().includes(query);

    const fileName = document.file_name?.toLowerCase().includes(query);

    return studentName || studentEmail || documentType || fileName;
  });

  // Loading screen.
  if (loading) {
    return (
      <div className="space-y-6">
        <BackButton to="/admin" />

        <div className="space-y-2">
          <div
            className={`h-7 w-48 rounded-lg animate-pulse ${
              isDark ? "bg-slate-700" : "bg-slate-200"
            }`}
          />

          <div
            className={`h-4 w-72 rounded-lg animate-pulse ${
              isDark ? "bg-slate-800" : "bg-slate-100"
            }`}
          />
        </div>

        <div
          className={`rounded-2xl border p-6 space-y-4 ${
            isDark
              ? "bg-slate-800 border-slate-700"
              : "bg-white border-slate-200"
          }`}
        >
          {[1, 2, 3].map((number) => (
            <div
              key={number}
              className={`h-16 rounded-xl animate-pulse ${
                isDark ? "bg-slate-700/50" : "bg-slate-100"
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-70 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border backdrop-blur-md max-w-md w-[calc(100%-2rem)] ${
            isDark
              ? "bg-slate-800/95 text-slate-100 border-slate-700 shadow-slate-950/40"
              : "bg-white/95 text-slate-800 border-slate-200/80"
          }`}
        >
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              toast.type === "success"
                ? isDark
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-emerald-100 text-emerald-600"
                : toast.type === "error"
                  ? isDark
                    ? "bg-red-500/20 text-red-400"
                    : "bg-red-100 text-red-600"
                  : isDark
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-amber-100 text-amber-600"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={18} />
            ) : toast.type === "error" ? (
              <AlertCircle size={18} />
            ) : (
              <Info size={18} />
            )}
          </div>

          <p className="text-xs sm:text-sm font-medium flex-1">
            {toast.message}
          </p>

          <button
            onClick={() => setToast(null)}
            aria-label="Close notification"
            className={`p-1 rounded-lg transition shrink-0 ${
              isDark
                ? "text-slate-400 hover:text-slate-200 hover:bg-slate-700"
                : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            }`}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Review Document Modal */}
      {selectedDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div
            className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl border ${
              isDark
                ? "bg-slate-800 border-slate-700"
                : "bg-white border-slate-200"
            }`}
          >
            {/* Modal Header */}
            <div
              className={`sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b ${
                isDark
                  ? "bg-slate-800 border-slate-700"
                  : "bg-white border-slate-100"
              }`}
            >
              <div>
                <h2
                  className={`text-base font-semibold ${
                    isDark ? "text-white" : "text-slate-800"
                  }`}
                >
                  Review Document
                </h2>

                <p className="text-xs text-slate-400 mt-0.5">
                  Verify or reject a document submitted by a student.
                </p>
              </div>

              <button
                onClick={closeReviewModal}
                aria-label="Close review modal"
                className={`p-1.5 rounded-lg transition ${
                  isDark
                    ? "text-slate-400 hover:text-slate-200 hover:bg-slate-700"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                }`}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Student and document details */}
              <div
                className={`border rounded-xl p-4 space-y-3 ${
                  isDark
                    ? "bg-slate-900/60 border-slate-700"
                    : "bg-slate-50 border-slate-200/80"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Student
                    </p>

                    <p
                      className={`text-sm font-semibold truncate ${
                        isDark ? "text-white" : "text-slate-800"
                      }`}
                    >
                      {selectedDocument.name}
                    </p>

                    <p
                      className={`text-xs truncate ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {selectedDocument.email}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium shrink-0 border ${getStatusBadgeClass(
                      selectedDocument.status,
                    )}`}
                  >
                    {getDocumentStatus(selectedDocument.status)}
                  </span>
                </div>

                <div
                  className={`pt-2.5 border-t grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs ${
                    isDark ? "border-slate-700/80" : "border-slate-200/60"
                  }`}
                >
                  <div>
                    <span className="text-slate-400 block mb-1">
                      Document Type
                    </span>

                    <span
                      className={`font-medium wrap-break-word ${
                        isDark ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      {selectedDocument.document_type}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">Uploaded</span>

                    <span
                      className={`font-medium ${
                        isDark ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      {selectedDocument.uploaded_at
                        ? new Date(
                            selectedDocument.uploaded_at,
                          ).toLocaleDateString()
                        : "Not available"}
                    </span>
                  </div>
                </div>

                {/* Document Preview */}
                <div
                  className={`mt-4 rounded-2xl border p-4 ${
                    isDark
                      ? "border-slate-700 bg-slate-900/50"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex flex-col items-center">
                    {loadingPreview ? (
                      <div
                        className={`w-40 h-40 rounded-xl flex flex-col items-center justify-center gap-2 ${
                          isDark ? "bg-slate-800" : "bg-slate-100"
                        }`}
                      >
                        <LoaderCircle
                          size={24}
                          className="animate-spin text-blue-500"
                        />

                        <span className="text-sm text-slate-400">
                          Loading preview...
                        </span>
                      </div>
                    ) : documentPreview?.url ? (
                      documentPreview.type.startsWith("image/") ? (
                        <img
                          src={documentPreview.url}
                          alt={selectedDocument.file_name || "Document preview"}
                          className={`w-40 h-40 object-contain rounded-xl border shadow-sm ${
                            isDark
                              ? "bg-slate-800 border-slate-700"
                              : "bg-white border-slate-200"
                          }`}
                        />
                      ) : (
                        <div
                          className={`w-40 h-40 rounded-xl border flex flex-col items-center justify-center gap-2 ${
                            isDark
                              ? "bg-slate-800 border-slate-700"
                              : "bg-white border-slate-200"
                          }`}
                        >
                          <FileText size={48} className="text-blue-500" />

                          <span className="text-xs text-slate-400">
                            Document ready
                          </span>
                        </div>
                      )
                    ) : (
                      <div
                        className={`w-40 h-40 rounded-xl border flex items-center justify-center ${
                          isDark
                            ? "bg-slate-800 border-slate-700"
                            : "bg-white border-slate-200"
                        }`}
                      >
                        <FileText size={48} className="text-slate-400" />
                      </div>
                    )}

                    <p
                      className={`mt-3 text-sm font-medium text-center break-all ${
                        isDark ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      {selectedDocument.file_name}
                    </p>

                    <button
                      type="button"
                      onClick={() => viewDocument(selectedDocument)}
                      disabled={loadingDocument}
                      className={`mt-2 text-sm font-semibold transition disabled:opacity-50 inline-flex items-center gap-2 ${
                        isDark
                          ? "text-blue-400 hover:text-blue-300"
                          : "text-blue-600 hover:text-blue-700"
                      }`}
                    >
                      {loadingDocument && (
                        <LoaderCircle size={15} className="animate-spin" />
                      )}

                      {loadingDocument ? "Opening..." : "View Full File"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Rejection Reason */}
              <div className="space-y-1.5">
                <label
                  htmlFor="rejectionReason"
                  className={`text-xs font-semibold flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 ${
                    isDark ? "text-slate-200" : "text-slate-700"
                  }`}
                >
                  <span>
                    Rejection Reason{" "}
                    <span className="text-red-500 font-bold">*</span>
                  </span>

                  <span className="text-[11px] font-normal text-slate-400">
                    Required when rejecting
                  </span>
                </label>

                <textarea
                  id="rejectionReason"
                  value={rejectionReason}
                  onChange={(event) => {
                    setRejectionReason(event.target.value);

                    if (rejectionError) {
                      setRejectionError("");
                    }
                  }}
                  placeholder="State why this document is being rejected..."
                  rows={3}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-xs sm:text-sm outline-none resize-none transition ${
                    isDark
                      ? rejectionError
                        ? "bg-red-950/20 border-red-500 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-red-500/20"
                        : "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      : rejectionError
                        ? "bg-red-50/20 border-red-500 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-red-100"
                        : "bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  }`}
                />

                {rejectionError && (
                  <p className="text-xs text-red-500 font-medium">
                    {rejectionError}
                  </p>
                )}
              </div>

              {/* Review Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2 justify-end">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => updateDocumentStatus("under_review")}
                  className={`w-full sm:w-auto px-3.5 py-2 text-xs font-medium rounded-xl transition disabled:opacity-50 border ${
                    isDark
                      ? "text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30"
                      : "text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200"
                  }`}
                >
                  Mark Under Review
                </button>

                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => updateDocumentStatus("rejected")}
                  className={`w-full sm:w-auto px-3.5 py-2 text-xs font-medium rounded-xl transition disabled:opacity-50 border ${
                    isDark
                      ? "text-red-400 bg-red-500/10 hover:bg-red-500/20 border-red-500/30"
                      : "text-red-600 hover:bg-red-50 border-red-200"
                  }`}
                >
                  Reject
                </button>

                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => updateDocumentStatus("verified")}
                  className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  {updatingStatus && (
                    <LoaderCircle size={14} className="animate-spin" />
                  )}
                  Verify Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Document Viewer */}
      {viewingDocument && documentUrl && (
        <div className="fixed inset-0 z-60 bg-slate-950 flex flex-col">
          {/* Viewer Header */}
          <div
            className={`h-16 shrink-0 border-b flex items-center justify-between px-4 sm:px-6 ${
              isDark
                ? "bg-slate-900 border-slate-800"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={closeDocumentViewer}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  isDark
                    ? "text-slate-300 hover:bg-slate-800 hover:text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                ← Back
              </button>

              <div
                className={`h-5 w-px ${
                  isDark ? "bg-slate-700" : "bg-slate-200"
                }`}
              />

              <div className="min-w-0">
                <p
                  className={`text-sm font-semibold truncate ${
                    isDark ? "text-white" : "text-slate-800"
                  }`}
                >
                  {viewingDocument.file_name}
                </p>

                <p className="text-[11px] text-slate-400 truncate">
                  {viewingDocument.document_type}
                </p>
              </div>
            </div>

            <button
              onClick={closeDocumentViewer}
              aria-label="Close document viewer"
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
                isDark
                  ? "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                  : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              }`}
            >
              <X size={18} />
            </button>
          </div>

          {/* Viewer Content */}
          <div
            className={`flex-1 min-h-0 p-4 sm:p-6 overflow-hidden flex items-center justify-center ${
              isDark ? "bg-slate-950" : "bg-slate-100"
            }`}
          >
            {/\.(jpg|jpeg|png|webp)$/i.test(viewingDocument.file_name || "") ? (
              <img
                src={documentUrl}
                alt={viewingDocument.file_name}
                className="max-w-full max-h-full object-contain rounded-xl shadow-sm"
              />
            ) : (
              <iframe
                src={documentUrl}
                title={viewingDocument.file_name}
                className={`w-full h-full rounded-xl shadow-sm border ${
                  isDark
                    ? "bg-slate-900 border-slate-800"
                    : "bg-white border-slate-200"
                }`}
              />
            )}
          </div>
        </div>
      )}

      {/* Page Header */}
      <BackButton to="/admin" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className={`text-xl sm:text-2xl font-bold ${
              isDark ? "text-white" : "text-slate-800"
            }`}
          >
            Document Verification
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review and verify student documents submitted to the portal.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-4 rounded-2xl border shadow-sm ${
          isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
        }`}
      >
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search by student, email, file, or document type..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm outline-none transition ${
              isDark
                ? "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 hover:bg-slate-900/90 focus:border-blue-500"
                : "bg-slate-50 hover:bg-slate-100/80 border-slate-200 text-slate-800 focus:border-blue-500"
            }`}
          />
        </div>

        <div
          className={`text-xs font-medium px-1 ${
            isDark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Showing{" "}
          <span
            className={`font-semibold ${
              isDark ? "text-slate-200" : "text-slate-700"
            }`}
          >
            {filteredDocuments.length}
          </span>{" "}
          of {documents.length} documents
        </div>
      </div>

      {/* Empty State */}
      {filteredDocuments.length === 0 ? (
        <div
          className={`rounded-2xl border p-8 sm:p-12 text-center space-y-3 ${
            isDark
              ? "bg-slate-800 border-slate-700"
              : "bg-white border-slate-200"
          }`}
        >
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${
              isDark
                ? "bg-blue-500/15 text-blue-400"
                : "bg-blue-50 text-blue-600"
            }`}
          >
            <FileText size={24} />
          </div>

          <h3
            className={`text-base font-semibold ${
              isDark ? "text-white" : "text-slate-800"
            }`}
          >
            {searchQuery
              ? "No matching documents found"
              : "No documents available"}
          </h3>

          <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
            {searchQuery
              ? "Try adjusting your search terms."
              : "Student documents will appear here once they are uploaded."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3.5 md:hidden">
            {filteredDocuments.map((document) => (
              <div
                key={document.id}
                className={`rounded-2xl border p-4 shadow-sm transition space-y-3 ${
                  isDark
                    ? "bg-slate-800 border-slate-700 hover:border-slate-600"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3
                      className={`font-semibold text-sm ${
                        isDark ? "text-white" : "text-slate-800"
                      }`}
                    >
                      {document.name}
                    </h3>

                    <p className="text-xs text-slate-400 mt-1 break-all">
                      {document.email}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border shrink-0 ${getStatusBadgeClass(
                      document.status,
                    )}`}
                  >
                    {getDocumentStatus(document.status)}
                  </span>
                </div>

                <div>
                  <p
                    className={`text-sm font-medium wrap-break-word ${
                      isDark ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {document.document_type}
                  </p>

                  <p className="text-xs text-slate-400 mt-1 break-all">
                    {document.file_name || "No file uploaded"}
                  </p>
                </div>

                <div
                  className={`pt-3 border-t flex items-center justify-between gap-3 ${
                    isDark ? "border-slate-700" : "border-slate-100"
                  }`}
                >
                  <span className="text-xs text-slate-400">
                    {document.uploaded_at
                      ? new Date(document.uploaded_at).toLocaleDateString()
                      : "Not uploaded"}
                  </span>

                  {document.status !== "required" && document.file_name && (
                    <button
                      onClick={() => {
                        setSelectedDocument(document);
                        setRejectionReason("");
                        setRejectionError("");
                        loadDocumentPreview(document.id);
                      }}
                      className={`text-xs font-semibold inline-flex items-center gap-0.5 px-2.5 py-1.5 rounded-lg transition shrink-0 ${
                        isDark
                          ? "text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20"
                          : "text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100"
                      }`}
                    >
                      Review
                      <ChevronRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div
            className={`hidden md:block rounded-2xl border shadow-sm overflow-hidden ${
              isDark
                ? "bg-slate-800 border-slate-700"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead
                  className={`border-b ${
                    isDark
                      ? "bg-slate-900/60 border-slate-700"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <tr>
                    <th
                      className={`px-4 lg:px-6 py-4 text-xs font-semibold uppercase tracking-wider ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Student
                    </th>

                    <th
                      className={`px-4 lg:px-6 py-4 text-xs font-semibold uppercase tracking-wider ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Document
                    </th>

                    <th
                      className={`px-4 lg:px-6 py-4 text-xs font-semibold uppercase tracking-wider ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Uploaded
                    </th>

                    <th
                      className={`px-4 lg:px-6 py-4 text-xs font-semibold uppercase tracking-wider ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Status
                    </th>

                    <th
                      className={`px-4 lg:px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody
                  className={`divide-y ${
                    isDark ? "divide-slate-700/60" : "divide-slate-100"
                  }`}
                >
                  {filteredDocuments.map((document) => (
                    <tr
                      key={document.id}
                      className={`transition group ${
                        isDark
                          ? "hover:bg-slate-700/40"
                          : "hover:bg-slate-50/80"
                      }`}
                    >
                      {/* Student */}
                      <td className="px-4 lg:px-6 py-4">
                        <div>
                          <p
                            className={`font-medium text-sm transition-colors ${
                              isDark
                                ? "text-slate-100 group-hover:text-blue-400"
                                : "text-slate-800 group-hover:text-blue-600"
                            }`}
                          >
                            {document.name}
                          </p>

                          <p className="text-xs text-slate-400 mt-1 break-all">
                            {document.email}
                          </p>
                        </div>
                      </td>

                      {/* Document */}
                      <td className="px-4 lg:px-6 py-4 max-w-sm">
                        <p
                          className={`font-medium text-sm wrap-break-word ${
                            isDark ? "text-slate-200" : "text-slate-700"
                          }`}
                        >
                          {document.document_type}
                        </p>

                        <p className="text-xs text-slate-400 mt-1 truncate">
                          {document.file_name || "No file uploaded"}
                        </p>
                      </td>

                      {/* Upload Date */}
                      <td
                        className={`px-4 lg:px-6 py-4 text-sm whitespace-nowrap ${
                          isDark ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        {document.uploaded_at
                          ? new Date(document.uploaded_at).toLocaleDateString()
                          : "Not uploaded"}
                      </td>

                      {/* Status */}
                      <td className="px-4 lg:px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${getStatusBadgeClass(
                            document.status,
                          )}`}
                        >
                          {getDocumentStatus(document.status)}
                        </span>
                      </td>

                      {/* Review Action */}
                      <td className="px-4 lg:px-6 py-4 text-right">
                        {document.status !== "required" &&
                          document.file_name && (
                            <button
                              onClick={() => {
                                setSelectedDocument(document);
                                setRejectionReason("");
                                setRejectionError("");
                                loadDocumentPreview(document.id);
                              }}
                              className={`inline-flex items-center gap-1 text-sm font-medium transition hover:underline ${
                                isDark
                                  ? "text-blue-400 hover:text-blue-300"
                                  : "text-blue-600 hover:text-blue-700"
                              }`}
                            >
                              Review
                              <ChevronRight size={15} />
                            </button>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
