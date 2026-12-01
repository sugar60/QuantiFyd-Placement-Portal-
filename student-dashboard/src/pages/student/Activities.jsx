import { useEffect, useState } from "react";
import {
  ListChecks,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Search,
  BookOpen,
  FileText,
  ClipboardList,
  CalendarDays,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function Activities() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({
    totalActivities: 0,
    verified: 0,
    pending: 0,
    rejected: 0,
  });

  const [selectedFilter, setSelectedFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH STUDENT ACTIVITIES
  // ==========================================

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/student/activities",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch activities.");
      }

      const data = await response.json();

      setActivities(data.activities || []);

      setStats(
        data.stats || {
          totalActivities: 0,
          verified: 0,
          pending: 0,
          rejected: 0,
        },
      );
    } catch (err) {
      console.error("Activities Error:", err);
      setError("Unable to load your activities. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  // ==========================================
  // STATISTICS CARDS
  // ==========================================

  const statCards = [
    {
      title: "Total Activities",
      value: stats.totalActivities,
      subtitle: "Recorded entries",
      icon: ListChecks,
      valueColor: isDark ? "text-blue-400" : "text-blue-600",
      iconBg: "bg-blue-600",
      badgeClass: isDark
        ? "bg-blue-500/20 text-blue-300 border border-blue-400/30"
        : "bg-blue-50 text-blue-600 border border-blue-100",
    },
    {
      title: "Verified",
      value: stats.verified,
      subtitle: "Approved",
      icon: CheckCircle2,
      valueColor: isDark ? "text-emerald-400" : "text-emerald-600",
      iconBg: "bg-emerald-600",
      badgeClass: isDark
        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
        : "bg-emerald-50 text-emerald-600 border border-emerald-100",
    },
    {
      title: "Pending Review",
      value: stats.pending,
      subtitle: "In review",
      icon: Clock3,
      valueColor: isDark ? "text-amber-400" : "text-amber-600",
      iconBg: "bg-amber-500",
      badgeClass: isDark
        ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
        : "bg-amber-50 text-amber-600 border border-amber-100",
    },
    {
      title: "Needs Attention",
      value: stats.rejected,
      subtitle: "Action required",
      icon: AlertCircle,
      valueColor: isDark ? "text-rose-400" : "text-rose-600",
      iconBg: "bg-rose-600",
      badgeClass: isDark
        ? "bg-rose-500/20 text-rose-300 border border-rose-400/30"
        : "bg-rose-50 text-rose-600 border border-rose-100",
    },
  ];

  // ==========================================
  // ACTIVITY CATEGORY FILTERS
  // ==========================================

  const filters = [
    { id: "all", label: "All Activities" },
    { id: "document", label: "Documents" },
    { id: "course", label: "Courses" },
    { id: "assessment", label: "Assessments" },
    { id: "event", label: "Events" },
  ];

  // ==========================================
  // SEARCH AND FILTER ACTIVITIES
  // ==========================================

  const filteredActivities = activities.filter((activity) => {
    const matchesFilter =
      selectedFilter === "all" || activity.activityType === selectedFilter;

    const matchesSearch =
      activity.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.issuer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.category?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // ==========================================
  // ACTIVITY STATUS
  // ==========================================

  const getStatusDetails = (activity) => {
    const { activityType, status } = activity;

    if (activityType === "document") {
      if (status === "verified") {
        return {
          label: "Verified",
          style: isDark
            ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
            : "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
      }

      if (status === "rejected") {
        return {
          label: "Needs Attention",
          style: isDark
            ? "bg-rose-500/20 text-rose-300 border-rose-400/30"
            : "bg-rose-50 text-rose-700 border-rose-200",
        };
      }

      return {
        label: status === "under_review" ? "Under Review" : "Pending",
        style: isDark
          ? "bg-amber-500/20 text-amber-300 border-amber-400/30"
          : "bg-amber-50 text-amber-700 border-amber-200",
      };
    }

    if (activityType === "course") {
      return status === "completed"
        ? {
            label: "Completed",
            style: isDark
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
              : "bg-emerald-50 text-emerald-700 border-emerald-200",
          }
        : {
            label: "Enrolled",
            style: isDark
              ? "bg-blue-500/20 text-blue-300 border-blue-400/30"
              : "bg-blue-50 text-blue-700 border-blue-200",
          };
    }

    if (activityType === "assessment") {
      return status === "completed"
        ? {
            label: "Completed",
            style: isDark
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
              : "bg-emerald-50 text-emerald-700 border-emerald-200",
          }
        : {
            label: "In Progress",
            style: isDark
              ? "bg-amber-500/20 text-amber-300 border-amber-400/30"
              : "bg-amber-50 text-amber-700 border-amber-200",
          };
    }

    if (activityType === "event") {
      return status === "registered"
        ? {
            label: "Registered",
            style: isDark
              ? "bg-blue-500/20 text-blue-300 border-blue-400/30"
              : "bg-blue-50 text-blue-700 border-blue-200",
          }
        : {
            label: "Cancelled",
            style: isDark
              ? "bg-rose-500/20 text-rose-300 border-rose-400/30"
              : "bg-rose-50 text-rose-700 border-rose-200",
          };
    }

    return {
      label: status,
      style: isDark
        ? "bg-slate-700 text-slate-300 border-slate-600"
        : "bg-slate-100 text-slate-600 border-slate-200",
    };
  };

  // ==========================================
  // ACTIVITY ICON & COLORS
  // ==========================================

  const getActivityConfig = (activityType) => {
    switch (activityType) {
      case "document":
        return {
          icon: FileText,
          color: isDark
            ? "text-blue-400 bg-blue-500/15 border border-blue-500/20"
            : "text-blue-600 bg-blue-50 border border-blue-100",
        };
      case "course":
        return {
          icon: BookOpen,
          color: isDark
            ? "text-violet-400 bg-violet-500/15 border border-violet-500/20"
            : "text-violet-600 bg-violet-50 border border-violet-100",
        };
      case "assessment":
        return {
          icon: ClipboardList,
          color: isDark
            ? "text-rose-400 bg-rose-500/15 border border-rose-500/20"
            : "text-rose-600 bg-rose-50 border border-rose-100",
        };
      case "event":
        return {
          icon: CalendarDays,
          color: isDark
            ? "text-amber-400 bg-amber-500/15 border border-amber-500/20"
            : "text-amber-600 bg-amber-50 border border-amber-100",
        };
      default:
        return {
          icon: ListChecks,
          color: isDark
            ? "text-slate-400 bg-slate-700 border border-slate-600"
            : "text-slate-600 bg-slate-50 border border-slate-100",
        };
    }
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";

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
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-md shrink-0 transition-colors duration-300 ${
                  isDark
                    ? "bg-slate-800 text-blue-400 border border-slate-700"
                    : "bg-white text-blue-600"
                }`}
              >
                <ListChecks size={32} className="sm:w-9 sm:h-9" />
              </div>

              <div>
                <p
                  className={`text-xs sm:text-sm font-medium mb-1 transition-colors duration-300 ${
                    isDark ? "text-blue-300" : "text-blue-100"
                  }`}
                >
                  Activity Log & History
                </p>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  My Activities
                </h1>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-xs transition-colors duration-300 ${
                      isDark
                        ? "bg-slate-800/80 text-slate-300 border border-slate-700"
                        : "bg-white/15 text-white border border-white/20"
                    }`}
                  >
                    Track your courses, assessments, events and document
                    submissions
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Refresh Button */}
            <div className="flex items-center gap-2 self-start md:self-auto">
              <button
                type="button"
                onClick={fetchActivities}
                title="Refresh Activities"
                aria-label="Refresh activities"
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold backdrop-blur-md transition shadow-xs active:scale-95 border ${
                  isDark
                    ? "bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700"
                    : "bg-white/10 hover:bg-white/20 border-white/20 text-white"
                }`}
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= STATISTICS CARDS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className={`rounded-2xl border shadow-xs p-4 sm:p-5 flex items-center justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 ${cardClass}`}
            >
              <div>
                <p className={`text-xs font-medium ${subtextClass}`}>
                  {stat.title}
                </p>

                <h2
                  className={`text-2xl sm:text-3xl font-bold mt-1.5 tracking-tight ${stat.valueColor}`}
                >
                  {stat.value}
                </h2>

                <span
                  className={`inline-block mt-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${stat.badgeClass}`}
                >
                  {stat.subtitle}
                </span>
              </div>

              <div
                className={`${stat.iconBg} p-3 rounded-2xl text-white shrink-0 shadow-xs`}
              >
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= FILTER AND SEARCH BAR ================= */}
      <div
        className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 ${cardClass}`}
      >
        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {filters.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap active:scale-95 ${
                selectedFilter === tab.id
                  ? "bg-blue-600 text-white shadow-xs"
                  : isDark
                    ? "bg-slate-700/60 text-slate-300 hover:bg-slate-700 border border-slate-700"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />

          <input
            type="text"
            placeholder="Search activities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-9.5 pr-3.5 py-2 rounded-xl text-xs outline-none transition ${
              isDark
                ? "bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                : "bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            }`}
          />
        </div>
      </div>

      {/* ================= SECTION TITLE ================= */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
            Activity Timeline
          </h2>
          <p className={`text-xs mt-0.5 ${subtextClass}`}>
            Showing {filteredActivities.length} recorded items
          </p>
        </div>

        {selectedFilter !== "all" && (
          <button
            onClick={() => setSelectedFilter("all")}
            className="text-xs font-semibold text-blue-500 hover:text-blue-600 transition cursor-pointer"
          >
            Clear Filter
          </button>
        )}
      </div>

      {/* ================= CONTENT STATES ================= */}
      {loading ? (
        <div
          className={`rounded-3xl p-12 text-center border flex flex-col items-center justify-center gap-3 ${cardClass}`}
        >
          <LoaderCircle size={30} className="text-blue-600 animate-spin" />
          <p className={`text-sm font-medium ${subtextClass}`}>
            Loading your activities...
          </p>
        </div>
      ) : error ? (
        <div
          className={`rounded-3xl p-10 text-center border flex flex-col items-center gap-3 ${
            isDark
              ? "bg-slate-800 border-rose-900/40 text-slate-200"
              : "bg-white border-red-200 text-slate-800"
          }`}
        >
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isDark ? "bg-rose-500/15 text-rose-400" : "bg-rose-50 text-rose-600"
            }`}
          >
            <AlertCircle size={24} />
          </div>

          <h3 className={`text-base font-bold ${headingClass}`}>
            Something went wrong
          </h3>

          <p className={`text-xs max-w-sm ${subtextClass}`}>{error}</p>

          <button
            onClick={fetchActivities}
            className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition shadow-xs active:scale-95"
          >
            <RefreshCw size={13} />
            Try Again
          </button>
        </div>
      ) : filteredActivities.length === 0 ? (
        <div
          className={`rounded-3xl p-12 text-center border flex flex-col items-center gap-2 ${cardClass}`}
        >
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-1 border ${
              isDark
                ? "bg-slate-700/60 text-slate-400 border-slate-700"
                : "bg-slate-50 text-slate-300 border-slate-100"
            }`}
          >
            <ListChecks size={28} />
          </div>

          <h3 className={`text-sm font-bold ${headingClass}`}>
            No activities found
          </h3>

          <p className={`text-xs max-w-sm ${subtextClass}`}>
            We couldn't find any activities matching your search or selected
            filter.
          </p>
        </div>
      ) : (
        /* ================= ACTIVITY LIST ================= */
        <div className="space-y-3">
          {filteredActivities.map((activity) => {
            const config = getActivityConfig(activity.activityType);
            const Icon = config.icon;
            const badge = getStatusDetails(activity);

            return (
              <div
                key={`${activity.activityType}-${activity.id}`}
                className={`rounded-2xl p-4 sm:p-5 border hover:shadow-md transition-all duration-300 space-y-3 ${cardClass}`}
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className={`p-3 rounded-2xl shrink-0 ${config.color}`}>
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`text-sm sm:text-base font-bold ${headingClass}`}>
                          {activity.title}
                        </h3>

                        <span
                          className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium border ${
                            isDark
                              ? "bg-slate-700 text-slate-300 border-slate-600"
                              : "bg-slate-100 text-slate-600 border-slate-200/60"
                          }`}
                        >
                          {activity.category}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 mt-1">
                        {activity.issuer || "QuantiFyd"}
                        {" • "}
                        {formatDate(activity.activityDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center self-start sm:self-auto shrink-0">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full border ${badge.style}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>

                {/* Description pill */}
                <div
                  className={`rounded-xl p-3 text-xs leading-relaxed border ${
                    isDark
                      ? "bg-slate-700/40 border-slate-700 text-slate-300"
                      : "bg-slate-50/80 border-slate-100 text-slate-600"
                  }`}
                >
                  {activity.description ||
                    (activity.activityType === "document"
                      ? "Your document has been submitted for verification."
                      : "Activity recorded in your account.")}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
