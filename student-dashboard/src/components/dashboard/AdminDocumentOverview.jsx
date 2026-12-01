import { useEffect, useState } from "react";
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  RefreshCw,
  AlertCircle,
  FileClock,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function AdminDocumentOverview() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalDocuments: 0,
    pendingDocuments: 0,
    underReviewDocuments: 0,
    verifiedDocuments: 0,
    rejectedDocuments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDocumentStats = async () => {
    try {
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/admin/document-stats",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch document statistics");
      }

      setStats(data.stats);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocumentStats();
  }, []);

  const documentItems = [
    {
      title: "Pending",
      value: stats.pendingDocuments,
      description: "Awaiting action",
      Icon: Clock,
      color: "amber",
    },
    {
      title: "Under Review",
      value: stats.underReviewDocuments,
      description: "In review process",
      Icon: FileClock,
      color: "blue",
    },
    {
      title: "Verified",
      value: stats.verifiedDocuments,
      description: "Successfully approved",
      Icon: CheckCircle2,
      color: "emerald",
    },
    {
      title: "Rejected",
      value: stats.rejectedDocuments,
      description: "Requires update",
      Icon: XCircle,
      color: "rose",
    },
  ];

  const colorStyles = {
    amber: {
      light: "bg-amber-50 text-amber-600 border-amber-200/60",
      dark: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    },
    blue: {
      light: "bg-blue-50 text-blue-600 border-blue-200/60",
      dark: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    },
    emerald: {
      light: "bg-emerald-50 text-emerald-600 border-emerald-200/60",
      dark: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    },
    rose: {
      light: "bg-rose-50 text-rose-600 border-rose-200/60",
      dark: "bg-rose-500/15 text-rose-400 border-rose-500/20",
    },
  };

  const cardClass = isDark
    ? "bg-slate-800/90 border-slate-700/80 shadow-slate-950/20"
    : "bg-white border-slate-200/90 shadow-slate-100";

  const headingClass = isDark ? "text-slate-100" : "text-slate-900";
  const mutedClass = isDark ? "text-slate-400" : "text-slate-500";

  return (
    <div
      className={`rounded-2xl border shadow-sm p-6 sm:p-7 transition-all duration-300 relative overflow-hidden h-full flex flex-col justify-between ${cardClass}`}
    >
      {/* Decorative ambient background glow */}
      <div
        className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-20 dark:opacity-10 bg-blue-500"
        aria-hidden="true"
      />

      <div className="flex flex-col flex-1 min-h-0">
        {/* Header Section */}
        <div className="flex items-center justify-between gap-3 mb-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${
                isDark
                  ? "bg-linear-to-br from-blue-500/20 to-indigo-500/10 text-blue-400 border border-blue-500/20"
                  : "bg-linear-to-br from-blue-50 to-indigo-50 text-blue-600 border border-blue-100"
              }`}
            >
              <FileText size={22} />
            </div>

            <div>
              <h2
                className={`text-lg font-bold tracking-tight ${headingClass}`}
              >
                Document Verification
              </h2>
              <p className={`text-xs sm:text-sm mt-0.5 ${mutedClass}`}>
                Student submission pipeline and status
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchDocumentStats}
              disabled={loading}
              className={`p-2.5 rounded-xl border transition-all ${
                isDark
                  ? "border-slate-700/80 bg-slate-900/40 text-slate-400 hover:text-white hover:bg-slate-700"
                  : "border-slate-200 bg-slate-50 text-slate-500 hover:text-blue-600 hover:bg-slate-100"
              }`}
              title="Refresh statistics"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Hero stat banner */}
        <div
          className={`rounded-xl p-3.5 mb-3.5 flex items-center justify-between gap-4 border transition-all relative z-10 ${
            isDark
              ? "bg-linear-to-r from-blue-900/30 via-slate-800 to-indigo-900/20 border-blue-500/20"
              : "bg-linear-to-r from-blue-50/80 via-white to-indigo-50/50 border-blue-100"
          }`}
        >
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-500 dark:text-blue-400"></div>
            <p
              className={`text-2xl font-bold mt-0.5 tracking-tight ${headingClass}`}
            >
              {loading ? "..." : stats.totalDocuments.toLocaleString("en-IN")}
            </p>
            <p className={`text-[11px] ${mutedClass}`}>
              Total files uploaded by students
            </p>
          </div>

          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isDark
                ? "bg-blue-500/20 border-blue-500/30 text-blue-300"
                : "bg-white border-blue-100 text-blue-600 shadow-sm"
            }`}
          >
            <FileText size={20} />
          </div>
        </div>

        {/* Error state or 2x2 status grid */}
        {error ? (
          <div
            className={`flex items-center gap-2.5 p-4 rounded-xl text-sm border ${
              isDark
                ? "bg-rose-500/10 border-rose-500/20 text-rose-400"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 relative z-10">
            {documentItems.map((item) => {
              const Icon = item.Icon;
              const colors = colorStyles[item.color];

              return (
                <div
                  key={item.title}
                  className={`rounded-xl border p-3 flex flex-col justify-between transition-all ${
                    isDark
                      ? "bg-slate-900/40 border-slate-700/60 hover:bg-slate-700/40"
                      : "bg-slate-50/70 border-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                        isDark ? colors.dark : colors.light
                      }`}
                    >
                      <Icon size={16} />
                    </div>

                    <p
                      className={`text-lg font-bold tracking-tight ${headingClass}`}
                    >
                      {loading ? "..." : item.value.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="mt-2">
                    <h3
                      className={`text-xs font-semibold truncate ${
                        isDark ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      {item.title}
                    </h3>

                    <p className={`text-[10px] truncate ${mutedClass}`}>
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div
        className={`mt-4 pt-4 border-t flex flex-wrap items-center justify-between gap-3 relative z-10 ${
          isDark ? "border-slate-700/80" : "border-slate-100"
        }`}
      >
        <p className={`text-xs ${mutedClass}`}>
          Realtime student document pipeline
        </p>

        <button
          type="button"
          onClick={() => navigate("/admin/documents")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
        >
          <span>Review All</span>
          <Eye size={13} />
        </button>
      </div>
    </div>
  );
}
