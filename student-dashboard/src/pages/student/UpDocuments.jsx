import {
  Upload,
  FileCheck,
  Clock3,
  CheckCircle2,
  AlertCircle,
  FileText,
  X,
  Eye,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useState, useEffect, useCallback } from "react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

// All 12 predefined document types available to every student.
// These are displayed even when no database record exists.
const DOCUMENT_TYPES = [
  {
    type: "Recommended Course Completion Certificate",
    description: "Proof of completing a recommended course.",
  },
  {
    type: "Professional Certification Document",
    description:
      "Certificate for an industry-recognized certification, such as AWS, Google, Microsoft, or CFA.",
  },
  {
    type: "Club Leadership Proof",
    description:
      "Evidence of holding a leadership position in a college club or committee.",
  },
  {
    type: "Club Membership Proof",
    description:
      "Supporting evidence of membership in a registered college club.",
  },
  {
    type: "Case Competition Participation Certificate",
    description: "Proof of participating in a case study competition.",
  },
  {
    type: "Case Competition Result Screenshot",
    description: "Evidence of competition participation or results.",
  },
  {
    type: "Case Competition Winning Certificate — Top 11–35 B-Schools",
    description:
      "Proof of winning a competition involving a Top 11–35 B-School.",
  },
  {
    type: "Case Competition Winning Certificate — Corporate / Top 10 B-Schools",
    description:
      "Proof of winning a competition organized by a corporate organization or Top 10 B-School.",
  },
  {
    type: "Prestige Proof — Competition Organizer",
    description:
      "Evidence that the competition organizer is a Top 10 B-School or major corporate organization.",
  },
  {
    type: "External Competition Winning Certificate",
    description:
      "Proof of winning a non-case competition, such as a quiz, debate, hackathon, sports, or cultural event.",
  },
  {
    type: "Case Study Publication Proof",
    description: "Evidence of a designed or published case study.",
  },
  {
    type: "AMCAT Score Report",
    description: "Official report showing the student's AMCAT score.",
  },
];

const API_BASE_URL = "";

const getStatusDetails = (status, isDark) => {
  switch (status) {
    case "uploaded":
      return {
        label: "Pending Review",
        icon: FileText,
        iconBg: isDark ? "bg-blue-500/15" : "bg-blue-100",
        iconColor: isDark ? "text-blue-400" : "text-blue-600",
        badge: isDark
          ? "bg-blue-500/20 text-blue-300 border border-blue-400/30"
          : "bg-blue-50 text-blue-700 border border-blue-200",
      };

    case "under_review":
      return {
        label: "Under Review",
        icon: Clock3,
        iconBg: isDark ? "bg-amber-500/15" : "bg-amber-100",
        iconColor: isDark ? "text-amber-400" : "text-amber-600",
        badge: isDark
          ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
          : "bg-amber-50 text-amber-700 border border-amber-200",
      };

    case "verified":
      return {
        label: "Approved",
        icon: CheckCircle2,
        iconBg: isDark ? "bg-emerald-500/15" : "bg-emerald-100",
        iconColor: isDark ? "text-emerald-400" : "text-emerald-600",
        badge: isDark
          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
          : "bg-emerald-50 text-emerald-700 border border-emerald-200",
      };

    case "rejected":
      return {
        label: "Needs Attention",
        icon: AlertCircle,
        iconBg: isDark ? "bg-rose-500/15" : "bg-rose-100",
        iconColor: isDark ? "text-rose-400" : "text-rose-600",
        badge: isDark
          ? "bg-rose-500/20 text-rose-300 border border-rose-400/30"
          : "bg-rose-50 text-rose-700 border border-rose-200",
      };

    case "required":
    default:
      return {
        label: "Not Uploaded",
        icon: Upload,
        iconBg: isDark ? "bg-slate-700" : "bg-slate-100",
        iconColor: isDark ? "text-slate-400" : "text-slate-500",
        badge: isDark
          ? "bg-slate-800 text-slate-400 border border-slate-700"
          : "bg-slate-100 text-slate-600 border border-slate-200",
      };
  }
};

export default function UpDocuments() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [loadingDocuments, setLoadingDocuments] = useState(true);

  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedDocumentType, setSelectedDocumentType] = useState(null);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [fetchError, setFetchError] = useState("");

  const [previewDocument, setPreviewDocument] = useState(null);

  // Match the predefined document types with records from the database.
  const documents = DOCUMENT_TYPES.map((item) => {
    const matchingDocuments = uploadedDocuments
      .filter((document) => document.document_type === item.type)
      .sort((a, b) => {
        const dateA = a.uploaded_at ? new Date(a.uploaded_at).getTime() : 0;
        const dateB = b.uploaded_at ? new Date(b.uploaded_at).getTime() : 0;
        return dateB - dateA || Number(b.id) - Number(a.id);
      });

    const existingDocument = matchingDocuments[0];

    return {
      ...item,
      ...(existingDocument || {}),
      document_type: item.type,
      status: existingDocument?.status || "required",
      file_name: existingDocument?.file_name || null,
      file_path: existingDocument?.file_path || null,
      rejection_reason: existingDocument?.rejection_reason || null,
      id: existingDocument?.id || null,
      uploaded_at: existingDocument?.uploaded_at || null,
      verified_at: existingDocument?.verified_at || null,
    };
  });

  const verifiedCount = documents.filter(
    (document) => document.status === "verified",
  ).length;

  const submittedCount = documents.filter((document) =>
    ["uploaded", "under_review", "verified"].includes(document.status),
  ).length;

  const fetchDocuments = useCallback(async () => {
    const token = localStorage.getItem("token");

    const request = token
      ? fetch(`${API_BASE_URL}/api/student/documents`, {
          method: "GET",
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
      : Promise.reject(
          new Error("Your session has expired. Please log in again."),
        );
    const response = await request;

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch documents.");
    }

    if (!Array.isArray(data)) {
      throw new Error("Unexpected response from the document server.");
    }

    return data;
  }, []);

  useEffect(() => {
    let active = true;

    fetchDocuments()
      .then((data) => {
        if (active) {
          setFetchError("");
          setUploadedDocuments(data);
        }
      })
      .catch((error) => {
        console.error("Fetch documents error:", error);
        if (active) {
          setFetchError(
            error.message || "Unable to load your documents. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoadingDocuments(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchDocuments]);

  const openUploadModal = (documentType) => {
    setSelectedDocumentType(documentType);
    setSelectedFile(null);
    setErrorMessage("");
    setSuccessMessage("");
    setShowUploadModal(true);
  };

  const closeUploadModal = () => {
    if (uploading) return;

    setShowUploadModal(false);
    setSelectedFile(null);
    setSelectedDocumentType(null);
    setErrorMessage("");
  };

  const handleFileSelection = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];
    const fileExtension = file.name
      .slice(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      setErrorMessage(
        "Please select a valid document (PDF) or image (JPG, PNG).",
      );
      setSelectedFile(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("The maximum allowed file size is 10 MB.");
      setSelectedFile(null);
      return;
    }

    setErrorMessage("");
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedDocumentType) {
      setErrorMessage("Please choose a file to upload.");
      return;
    }

    try {
      setUploading(true);
      setErrorMessage("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const formData = new FormData();
      formData.append("document", selectedFile);
      formData.append("documentType", selectedDocumentType);

      const response = await fetch(`${API_BASE_URL}/api/student/documents`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Document upload failed.");
      }

      try {
        const documents = await fetchDocuments();
        setFetchError("");
        setUploadedDocuments(documents);
      } catch (error) {
        console.error("Fetch documents error:", error);
        setFetchError(
          error.message || "Unable to load your documents. Please try again.",
        );
      } finally {
        setLoadingDocuments(false);
      }

      setSuccessMessage(
        "Document submitted successfully! It is now awaiting review.",
      );

      setSelectedFile(null);
      setShowUploadModal(false);
      setSelectedDocumentType(null);
    } catch (error) {
      console.error("Document upload error:", error);
      setErrorMessage(error.message || "Something went wrong while uploading.");
    } finally {
      setUploading(false);
    }
  };

  const openDocumentPreview = (document) => {
    if (!document.file_path) {
      setErrorMessage("No uploaded file is available for this document.");
      return;
    }

    setPreviewDocument(document);
  };

  const closeDocumentPreview = () => {
    setPreviewDocument(null);
  };

  const getDocumentUrl = (filePath) => {
    if (!filePath) return "";

    const normalizedPath = filePath.replace(/\\/g, "/");
    const documentsIndex = normalizedPath.lastIndexOf("documents/");

    if (documentsIndex === -1) return "";

    return `${API_BASE_URL}/uploads/${normalizedPath.slice(documentsIndex)}`;
  };

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const dividerClass = isDark ? "border-slate-700" : "border-slate-100";

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <BackButton to="/student" />

      {/* ================= HERO BANNER ================= */}
      <div
        className={`relative overflow-hidden rounded-3xl shadow-lg text-white transition-all duration-300 ${
          isDark
            ? "bg-linear-to-br from-slate-900 via-slate-800 to-blue-950 border border-slate-700/80"
            : "bg-linear-to-br from-blue-600 via-blue-600 to-indigo-700"
        }`}
      >
        {/* Decorative ambient shapes */}
        <div
          className={`absolute -top-20 -right-20 w-72 h-72 rounded-full pointer-events-none transition-colors duration-300 ${
            isDark ? "bg-blue-500/10 blur-2xl" : "bg-white/10"
          }`}
        />
        <div
          className={`absolute -bottom-24 -left-16 w-60 h-60 rounded-full pointer-events-none transition-colors duration-300 ${
            isDark ? "bg-indigo-500/10 blur-2xl" : "bg-white/10"
          }`}
        />

        <div className="relative px-6 py-6 md:px-8 md:py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5">
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-md shrink-0 transition-colors duration-300 ${
                  isDark
                    ? "bg-slate-800 text-blue-400 border border-slate-700"
                    : "bg-white text-blue-600"
                }`}
              >
                <FileText size={28} className="sm:w-8 sm:h-8" />
              </div>

              <div>
                <p
                  className={`text-xs sm:text-sm font-medium mb-1 transition-colors duration-300 ${
                    isDark ? "text-blue-300" : "text-blue-100"
                  }`}
                >
                  Verification & Placement Records
                </p>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Upload Documents
                </h1>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-xs transition-colors duration-300 ${
                      isDark
                        ? "bg-slate-800/80 text-slate-300 border border-slate-700"
                        : "bg-white/15 text-white border border-white/20"
                    }`}
                  >
                    Upload and track placement readiness proof
                  </span>
                </div>
              </div>
            </div>

            {/* Approval Progress Card */}
            <div
              className={`rounded-2xl px-5 py-3 shadow-xs border transition-colors duration-300 w-full md:w-auto ${
                isDark
                  ? "bg-slate-800/80 border-slate-700 text-slate-100 backdrop-blur-md"
                  : "bg-white/10 border-white/20 text-white backdrop-blur-md"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    isDark ? "bg-slate-700 text-emerald-400" : "bg-white/20 text-white"
                  }`}
                >
                  <FileCheck size={22} />
                </div>

                <div>
                  <p
                    className={`text-xs ${
                      isDark ? "text-slate-400" : "text-blue-100"
                    }`}
                  >
                    Documents Approved
                  </p>

                  <p className="text-lg sm:text-xl font-bold leading-tight">
                    {verifiedCount}{" "}
                    <span
                      className={`text-sm font-normal ${
                        isDark ? "text-slate-400" : "text-blue-200"
                      }`}
                    >
                      / {DOCUMENT_TYPES.length}
                    </span>
                  </p>

                  <p
                    className={`text-[11px] mt-0.5 ${
                      isDark ? "text-emerald-400" : "text-emerald-300"
                    }`}
                  >
                    {submittedCount} submitted for review
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= SUCCESS NOTIFICATION ================= */}
      {successMessage && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-2xl border p-4 shadow-xs ${
            isDark
              ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
              : "bg-green-50 border-green-200 text-green-800"
          }`}
        >
          <CheckCircle2 size={20} className="text-emerald-500 shrink-0 mt-0.5" />

          <div className="flex-1">
            <p className="text-sm font-semibold">Success</p>
            <p className="text-xs mt-0.5 opacity-90">{successMessage}</p>
          </div>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss success message"
            className="text-emerald-500 hover:text-emerald-400"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* ================= FETCH ERROR ================= */}
      {fetchError && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-2xl border p-4 shadow-xs ${
            isDark
              ? "bg-rose-950/40 border-rose-800 text-rose-300"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <AlertCircle size={20} className="text-rose-500 shrink-0 mt-0.5" />

          <div className="flex-1">
            <p className="text-sm font-semibold">Unable to load documents</p>
            <p className="text-xs mt-0.5 opacity-90">{fetchError}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoadingDocuments(true);
              fetchDocuments();
            }}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition"
          >
            <RefreshCw size={13} />
            Retry
          </button>
        </div>
      )}

      {/* ================= HELPFUL INFO BANNER ================= */}
      <div
        className={`rounded-2xl border p-4 flex items-start gap-3.5 ${
          isDark
            ? "bg-slate-800 border-slate-700 text-slate-300"
            : "bg-blue-50/70 border-blue-100 text-blue-900"
        }`}
      >
        <div
          className={`p-2.5 rounded-xl shrink-0 border ${
            isDark
              ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
              : "bg-white text-blue-600 border-blue-200"
          }`}
        >
          <Upload size={18} />
        </div>

        <div>
          <h2 className={`text-sm font-bold ${headingClass}`}>
            Keep your placement documents current
          </h2>

          <p className={`text-xs mt-0.5 leading-relaxed ${subtextClass}`}>
            All {DOCUMENT_TYPES.length} required document categories are
            available below. Upload your files and our placement verification
            committee will validate them. In case of rejections, you can upload
            an updated replacement directly.
          </p>
        </div>
      </div>

      {/* ================= DOCUMENTS SECTION ================= */}
      <div className={`rounded-3xl border p-5 sm:p-6 ${cardClass}`}>
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between mb-5 pb-4 border-b gap-3 ${dividerClass}`}
        >
          <div>
            <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
              Your Documents
            </h2>

            <p className={`text-xs mt-0.5 ${subtextClass}`}>
              Upload, review, and manage your placement verifications.
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold w-fit border ${
              isDark
                ? "bg-slate-700 text-slate-300 border-slate-600"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            {DOCUMENT_TYPES.length} Document Categories
          </span>
        </div>

        {loadingDocuments ? (
          <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle size={32} className="animate-spin text-blue-600" />
            <p className={`text-sm font-medium mt-3 ${subtextClass}`}>
              Loading your documents...
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((document) => {
              const statusDetails = getStatusDetails(document.status, isDark);
              const StatusIcon = statusDetails.icon;

              const isApproved = document.status === "verified";
              const isPending =
                document.status === "uploaded" ||
                document.status === "under_review";
              const canUpload =
                document.status === "required" ||
                document.status === "rejected";

              return (
                <div
                  key={document.document_type}
                  className={`group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 sm:p-5 rounded-2xl border transition-all duration-200 hover:shadow-md ${
                    isDark
                      ? "bg-slate-700/40 border-slate-700/80 hover:bg-slate-700/70 hover:border-slate-600"
                      : "bg-slate-50/70 border-slate-100 hover:bg-slate-50 hover:border-slate-200"
                  }`}
                >
                  <div className="flex items-start gap-4 w-full flex-1 min-w-0">
                    {/* Status Icon */}
                    <div
                      className={`${statusDetails.iconBg} w-12 h-12 rounded-2xl flex items-center justify-center shrink-0`}
                    >
                      <StatusIcon
                        size={21}
                        className={statusDetails.iconColor}
                      />
                    </div>

                    {/* Document Details */}
                    <div className="flex-1 min-w-0">
                      <h3
                        className={`font-bold text-sm sm:text-base leading-snug ${headingClass}`}
                      >
                        {document.document_type}
                      </h3>

                      <p
                        className={`text-xs mt-1 leading-relaxed ${subtextClass}`}
                      >
                        {document.description}
                      </p>

                      <p
                        className={`text-xs mt-2 break-all font-medium ${
                          document.file_name
                            ? isDark
                              ? "text-blue-400"
                              : "text-blue-600"
                            : "text-slate-400 italic"
                        }`}
                      >
                        {document.file_name || "No document uploaded yet"}
                      </p>

                      {document.uploaded_at && (
                        <p className="text-[11px] text-slate-400 mt-1">
                          Submitted:{" "}
                          {new Date(document.uploaded_at).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </p>
                      )}

                      <div className="mt-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ${statusDetails.badge}`}
                        >
                          <StatusIcon size={12} />
                          {statusDetails.label}
                        </span>
                      </div>

                      {/* Rejection Reason Notice */}
                      {document.status === "rejected" && (
                        <div
                          className={`mt-3 rounded-xl border p-3 ${
                            isDark
                              ? "bg-rose-950/40 border-rose-900/60 text-rose-300"
                              : "bg-rose-50 border-rose-200 text-rose-700"
                          }`}
                        >
                          <p className="text-xs font-bold">
                            Reason for rejection:
                          </p>
                          <p className="text-xs mt-1 leading-relaxed">
                            {document.rejection_reason ||
                              "The document was rejected. Please review guidelines and submit a revised version."}
                          </p>
                        </div>
                      )}

                      {/* Approved Confirmation */}
                      {isApproved && document.verified_at && (
                        <p className="text-[11px] text-emerald-500 font-medium mt-2">
                          Verified on{" "}
                          {new Date(document.verified_at).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
                    {document.file_path && (
                      <button
                        type="button"
                        onClick={() => openDocumentPreview(document)}
                        className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer border ${
                          isDark
                            ? "bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-600"
                            : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    )}

                    {isApproved && (
                      <div
                        className={`flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border ${
                          isDark
                            ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        <CheckCircle2 size={16} />
                        Approved
                      </div>
                    )}

                    {isPending && (
                      <div
                        className={`flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border ${
                          isDark
                            ? "bg-amber-500/15 text-amber-400 border-amber-500/20"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        <Clock3 size={15} />
                        {document.status === "uploaded"
                          ? "Pending Review"
                          : "Under Review"}
                      </div>
                    )}

                    {canUpload && (
                      <button
                        type="button"
                        onClick={() => openUploadModal(document.document_type)}
                        className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 shadow-sm transition active:scale-95 cursor-pointer"
                      >
                        <Upload size={15} />
                        {document.status === "rejected"
                          ? "Upload Again"
                          : "Upload"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= UPLOAD GUIDELINES ================= */}
      <div className={`rounded-3xl border p-6 ${cardClass}`}>
        <div className="flex items-center gap-3 mb-5">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
              isDark
                ? "bg-slate-700 text-slate-300 border-slate-600"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            <AlertCircle size={20} />
          </div>

          <div>
            <h2 className={`font-bold ${headingClass}`}>Upload Guidelines</h2>
            <p className={`text-xs mt-0.5 ${subtextClass}`}>
              Important requirements before submitting your proofs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            "Upload clear, legible, and uncropped document scans or digital certificates.",
            "Accepted formats: PDF, JPG, JPEG, and PNG.",
            "Maximum file size permitted: 10 MB per document.",
            "Confirm that full student name, date, and issuer name are clearly visible.",
            "Submitted documents will be verified by the placement committee.",
            "If a document is rejected, review the given reason and resubmit a corrected file.",
          ].map((guideline) => (
            <div
              key={guideline}
              className={`flex gap-3 p-3.5 rounded-2xl border transition ${
                isDark
                  ? "bg-slate-700/40 border-slate-700 text-slate-300"
                  : "bg-slate-50 border-slate-100 text-slate-600"
              }`}
            >
              <span className="text-blue-500 font-bold shrink-0">✓</span>
              <p className="text-xs leading-relaxed">{guideline}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ================= UPLOAD MODAL ================= */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-modal-title"
            className={`w-full max-w-md rounded-3xl p-6 shadow-2xl border ${
              isDark
                ? "bg-slate-800 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-800"
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                    isDark
                      ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
                      : "bg-blue-50 text-blue-600 border-blue-100"
                  }`}
                >
                  <Upload size={21} />
                </div>

                <div>
                  <h2
                    id="upload-modal-title"
                    className={`text-base font-bold ${headingClass}`}
                  >
                    Upload Document
                  </h2>
                  <p className={`text-xs mt-0.5 line-clamp-1 ${subtextClass}`}>
                    {selectedDocumentType}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeUploadModal}
                disabled={uploading}
                aria-label="Close upload dialog"
                className={`p-2 rounded-xl transition ${
                  isDark
                    ? "text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                    : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                }`}
              >
                <X size={18} />
              </button>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                isDark
                  ? "bg-slate-900/60 border-slate-700"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <p className={`text-xs font-semibold ${headingClass}`}>
                Select document file
              </p>

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={handleFileSelection}
                disabled={uploading}
                className="block w-full mt-3 text-xs file:mr-3 file:rounded-xl file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:font-semibold file:text-white hover:file:bg-blue-700 cursor-pointer"
              />

              {selectedFile && (
                <div
                  className={`flex items-start gap-2.5 mt-3 p-3 rounded-xl border ${
                    isDark
                      ? "bg-slate-800 border-slate-700 text-slate-200"
                      : "bg-white border-slate-200 text-slate-700"
                  }`}
                >
                  <FileText
                    size={17}
                    className="text-blue-500 shrink-0 mt-0.5"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium break-all">
                      {selectedFile.name}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-400 mt-2.5">
              Supported formats: PDF, JPG, JPEG, PNG. Max: 10 MB.
            </p>

            {errorMessage && (
              <div
                role="alert"
                className={`flex items-start gap-2 mt-3.5 rounded-xl border p-3 ${
                  isDark
                    ? "bg-rose-950/40 border-rose-900 text-rose-300"
                    : "bg-rose-50 border-rose-200 text-rose-700"
                }`}
              >
                <AlertCircle size={16} className="text-rose-500 shrink-0 mt-0.5" />
                <p className="text-xs">{errorMessage}</p>
              </div>
            )}

            <div className="flex justify-end gap-2.5 mt-6">
              <button
                type="button"
                onClick={closeUploadModal}
                disabled={uploading}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  isDark
                    ? "border-slate-700 text-slate-300 hover:bg-slate-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
                className="flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-xs cursor-pointer"
              >
                {uploading ? (
                  <>
                    <LoaderCircle size={14} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={14} />
                    Submit Document
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DOCUMENT PREVIEW MODAL ================= */}
      {previewDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            className={`w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl shadow-2xl flex flex-col border ${
              isDark
                ? "bg-slate-800 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-800"
            }`}
          >
            <div
              className={`flex items-start justify-between gap-4 border-b p-4 sm:p-5 ${dividerClass}`}
            >
              <div className="min-w-0">
                <h2 className={`font-bold text-sm sm:text-base ${headingClass}`}>
                  Document Preview
                </h2>
                <p className={`text-xs mt-0.5 break-all ${subtextClass}`}>
                  {previewDocument.file_name}
                </p>
              </div>

              <button
                type="button"
                onClick={closeDocumentPreview}
                aria-label="Close preview"
                className={`p-2 rounded-xl transition ${
                  isDark
                    ? "text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                <X size={18} />
              </button>
            </div>

            <div
              className={`flex-1 overflow-auto p-4 ${
                isDark ? "bg-slate-900" : "bg-slate-100"
              }`}
            >
              {previewDocument.file_name?.match(/\.(jpg|jpeg|png)$/i) ? (
                <img
                  src={getDocumentUrl(previewDocument.file_path)}
                  alt={previewDocument.document_type}
                  className="max-w-full h-auto mx-auto rounded-xl shadow-md"
                />
              ) : (
                <iframe
                  title={previewDocument.document_type}
                  src={getDocumentUrl(previewDocument.file_path)}
                  className="w-full h-[65vh] rounded-xl bg-white shadow-sm"
                />
              )}
            </div>

            <div className={`flex justify-end gap-2.5 border-t p-4 ${dividerClass}`}>
              <a
                href={getDocumentUrl(previewDocument.file_path)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition"
              >
                <Eye size={14} />
                Open in New Tab
              </a>

              <button
                type="button"
                onClick={closeDocumentPreview}
                className={`px-4 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  isDark
                    ? "border-slate-700 text-slate-300 hover:bg-slate-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
