import { useEffect, useState } from "react";
import {
  UserPlus,
  BookOpen,
  ClipboardList,
  GraduationCap,
  FileCheck,
  CalendarDays,
  RefreshCw,
  Activity,
  Clock,
  AlertCircle,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const activityIcons = {
  student: UserPlus,
  course: BookOpen,
  assessment: ClipboardList,
  faculty: GraduationCap,
  document: FileCheck,
  event: CalendarDays,
};

function getRelativeTime(date) {
  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 1000),
  );

  if (Number.isNaN(seconds)) return "Recently";
  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours > 1 ? "s" : ""} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminRecentActivity() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchActivities = async () => {
      try {
        setError("");

        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/admin/recent-activity",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error("Unable to load recent activities.");
        }

        const data = await response.json();
        setActivities(data.activities || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Recent activity error:", err);
          setError("Couldn't load recent activities.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchActivities();

    const interval = setInterval(fetchActivities, 30000);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, []);

  const formatCategory = (category) => {
    if (!category) return "Activity";
    return category.charAt(0).toUpperCase() + category.slice(1);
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
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className={`text-lg font-bold tracking-tight ${headingClass}`}>
              Recent Activity
            </h2>

            <p className={`text-xs sm:text-sm mt-0.5 ${mutedClass}`}>
              Latest updates across the portal
            </p>
          </div>

          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center ${
              isDark ? "bg-blue-500/15" : "bg-blue-50"
            }`}
          >
            <Activity
              size={20}
              className={isDark ? "text-blue-400" : "text-blue-600"}
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center flex-1 min-h-75">
            <RefreshCw
              size={24}
              className={`animate-spin ${
                isDark ? "text-blue-400" : "text-blue-600"
              }`}
            />

            <p className={`text-sm mt-3 ${mutedClass}`}>
              Loading activities...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center flex-1 min-h-75 text-center">
            <AlertCircle size={26} className="text-red-500 mb-2" />

            <p
              className={`text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}
            >
              {error}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-3 text-sm font-medium text-blue-500 hover:text-blue-600"
            >
              Refresh page
            </button>
          </div>
        ) : activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 min-h-75 text-center">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                isDark ? "bg-slate-700" : "bg-slate-100"
              }`}
            >
              <Clock
                size={22}
                className={isDark ? "text-slate-400" : "text-slate-500"}
              />
            </div>

            <p className={`font-medium mt-3 ${headingClass}`}>
              No activity yet
            </p>

            <p className={`text-xs mt-1 ${mutedClass}`}>
              Activities will appear here as actions happen.
            </p>
          </div>
        ) : (
          <div
            className={`h-85 overflow-y-auto pr-2 space-y-1 ${
              isDark ? "custom-scrollbar-dark" : "custom-scrollbar"
            }`}
          >
            {activities.map((activity) => {
              const Icon =
                activityIcons[activity.category?.toLowerCase()] || Activity;

              return (
                <div
                  key={activity.id}
                  className={`flex items-start gap-3 px-3 py-3 rounded-xl transition-colors ${
                    isDark ? "hover:bg-slate-700/60" : "hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isDark ? "bg-blue-500/15" : "bg-blue-50"
                    }`}
                  >
                    <Icon
                      size={17}
                      className={isDark ? "text-blue-400" : "text-blue-600"}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-sm font-semibold truncate ${headingClass}`}
                      >
                        {activity.title}
                      </p>

                      <span
                        title={new Date(activity.created_at).toLocaleString(
                          "en-IN",
                        )}
                        className={`text-[11px] whitespace-nowrap shrink-0 ${mutedClass}`}
                      >
                        {getRelativeTime(activity.created_at)}
                      </span>
                    </div>

                    <p
                      className={`text-xs leading-relaxed mt-1 line-clamp-2 ${mutedClass}`}
                    >
                      {activity.description}
                    </p>

                    <span
                      className={`inline-block mt-2 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        isDark
                          ? "bg-slate-700 text-slate-300"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {formatCategory(activity.category)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!loading && !error && activities.length > 0 && (
        <div
          className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${
            isDark ? "border-slate-700/80" : "border-slate-100"
          }`}
        >
          <span className={mutedClass}>
            Showing {activities.length} recent activities
          </span>

          <span className="font-medium text-blue-500">
            Auto-refreshes every 30s
          </span>
        </div>
      )}
    </div>
  );
}
