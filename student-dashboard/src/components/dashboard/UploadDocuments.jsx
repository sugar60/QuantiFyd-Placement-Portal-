import { useEffect, useState } from "react";
import {
  Upload,
  FileCheck,
  Clock3,
  ChevronRight,
  LoaderCircle,
  FileText,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function UploadDocuments() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/student/documents",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (response.ok) {
          setDocuments(Array.isArray(data) ? data : data.documents || []);
        } else {
          console.error("Failed to fetch documents:", data.message);
        }
      } catch (error) {
        console.error("Error fetching documents:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const dividerClass = isDark ? "border-slate-700" : "border-slate-100";

  const getDocumentStyle = (status) => {
    switch (status) {
      case "verified":
        return {
          icon: FileCheck,
          iconBg: isDark ? "bg-emerald-500/15" : "bg-green-100",
          iconColor: isDark ? "text-emerald-400" : "text-green-600",
          badgeClass: isDark
            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
            : "bg-green-50 text-green-700 border border-green-200",
          label: "Verified",
        };
      case "rejected":
        return {
          icon: AlertCircle,
          iconBg: isDark ? "bg-rose-500/15" : "bg-red-100",
          iconColor: isDark ? "text-rose-400" : "text-red-600",
          badgeClass: isDark
            ? "bg-rose-500/20 text-rose-300 border border-rose-400/30"
            : "bg-red-50 text-red-700 border border-red-200",
          label: "Needs Attention",
        };
      case "under_review":
      default:
        return {
          icon: Clock3,
          iconBg: isDark ? "bg-amber-500/15" : "bg-amber-100",
          iconColor: isDark ? "text-amber-400" : "text-amber-600",
          badgeClass: isDark
            ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
            : "bg-amber-50 text-amber-700 border border-amber-200",
          label: status === "under_review" ? "Under Review" : "Pending",
        };
    }
  };

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 transition-all duration-300 ${cardClass}`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
            Uploaded Documents
          </h2>
          <p className={`text-xs mt-0.5 ${subtextClass}`}>
            Track verification status of your submissions
          </p>
        </div>

        <button
          onClick={() => navigate("/student/upload")}
          className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition ${
            isDark
              ? "text-blue-400 hover:bg-slate-700"
              : "text-blue-600 hover:bg-blue-50"
          }`}
        >
          Manage
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 gap-2">
          <LoaderCircle size={20} className="animate-spin text-blue-600" />
          <p className={`text-xs ${subtextClass}`}>Loading documents...</p>
        </div>
      ) : documents.length === 0 ? (
        <div className="text-center py-12">
          <p className={`text-xs ${subtextClass}`}>
            No documents uploaded yet.
          </p>
          <button
            onClick={() => navigate("/student/upload")}
            className="mt-3 text-xs font-semibold text-blue-500 hover:text-blue-600 underline"
          >
            Upload your first document
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.slice(0, 4).map((doc) => {
            const style = getDocumentStyle(doc.status);
            const Icon = style.icon;

            return (
              <div
                key={doc.id || doc.document_type}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition ${
                  isDark
                    ? "bg-slate-700/40 border-slate-700/80 hover:border-slate-600"
                    : "bg-slate-50 border-slate-100 hover:border-slate-200"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 ${style.iconBg} ${style.iconColor}`}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className={`text-xs sm:text-sm font-semibold truncate ${headingClass}`}>
                      {doc.document_type || doc.title}
                    </p>
                    <p className={`text-[11px] mt-0.5 ${subtextClass}`}>
                      {doc.file_name || "Submitted document"}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 ml-2">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${style.badgeClass}`}
                  >
                    {style.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
