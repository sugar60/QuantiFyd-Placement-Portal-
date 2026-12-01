import { useEffect, useState } from "react";
import {
  Check,
  Clock3,
  X,
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  LoaderCircle,
  Clock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function RecentActivities() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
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
          throw new Error("Failed to fetch activities");
        }

        const data = await response.json();
        setActivities((data.activities || []).slice(0, 4));
      } catch (error) {
        console.error("Recent Activities Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const dividerClass = isDark ? "border-slate-700" : "border-slate-100";

  const getActivityStyle = (activity) => {
    const { activityType, status } = activity;

    if (activityType === "document") {
      if (status === "verified") {
        return {
          status: "Document Verified",
          icon: Check,
          iconBg: isDark ? "bg-emerald-500/15" : "bg-green-100",
          iconColor: isDark ? "text-emerald-400" : "text-green-600",
          statusColor: isDark ? "text-emerald-400" : "text-green-600",
        };
      }

      if (status === "rejected") {
        return {
          status: "Document Rejected",
          icon: X,
          iconBg: isDark ? "bg-rose-500/15" : "bg-red-100",
          iconColor: isDark ? "text-rose-400" : "text-red-500",
          statusColor: isDark ? "text-rose-400" : "text-red-500",
        };
      }

      return {
        status: status === "under_review" ? "Under Review" : "Pending Verification",
        icon: Clock3,
        iconBg: isDark ? "bg-amber-500/15" : "bg-amber-100",
        iconColor: isDark ? "text-amber-400" : "text-amber-600",
        statusColor: isDark ? "text-amber-400" : "text-amber-600",
      };
    }

    if (activityType === "course") {
      return status === "completed"
        ? {
            status: "Course Completed",
            icon: BookOpen,
            iconBg: isDark ? "bg-emerald-500/15" : "bg-emerald-100",
            iconColor: isDark ? "text-emerald-400" : "text-emerald-600",
            statusColor: isDark ? "text-emerald-400" : "text-emerald-600",
          }
        : {
            status: "Enrolled in Course",
            icon: BookOpen,
            iconBg: isDark ? "bg-blue-500/15" : "bg-blue-100",
            iconColor: isDark ? "text-blue-400" : "text-blue-600",
            statusColor: isDark ? "text-blue-400" : "text-blue-600",
          };
    }

    if (activityType === "assessment") {
      return status === "completed"
        ? {
            status: "Assessment Submitted",
            icon: ClipboardList,
            iconBg: isDark ? "bg-violet-500/15" : "bg-purple-100",
            iconColor: isDark ? "text-violet-400" : "text-purple-600",
            statusColor: isDark ? "text-violet-400" : "text-purple-600",
          }
        : {
            status: "Assessment Started",
            icon: ClipboardList,
            iconBg: isDark ? "bg-amber-500/15" : "bg-amber-100",
            iconColor: isDark ? "text-amber-400" : "text-amber-600",
            statusColor: isDark ? "text-amber-400" : "text-amber-600",
          };
    }

    if (activityType === "event") {
      return status === "registered"
        ? {
            status: "Event Registered",
            icon: CalendarDays,
            iconBg: isDark ? "bg-blue-500/15" : "bg-blue-100",
            iconColor: isDark ? "text-blue-400" : "text-blue-600",
            statusColor: isDark ? "text-blue-400" : "text-blue-600",
          }
        : {
            status: "Event Registration Cancelled",
            icon: X,
            iconBg: isDark ? "bg-rose-500/15" : "bg-red-100",
            iconColor: isDark ? "text-rose-400" : "text-red-500",
            statusColor: isDark ? "text-rose-400" : "text-red-500",
          };
    }

    return {
      status: "Activity Recorded",
      icon: FileText,
      iconBg: isDark ? "bg-slate-700" : "bg-slate-100",
      iconColor: isDark ? "text-slate-300" : "text-slate-600",
      statusColor: isDark ? "text-slate-300" : "text-slate-600",
    };
  };

  const formatDate = (date) => {
    if (!date) return "Recently";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "Recently";
    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 transition-all duration-300 ${cardClass}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
            Recent Activities
          </h2>
          <p className={`text-xs mt-0.5 ${subtextClass}`}>
            Latest updates on your actions and progress
          </p>
        </div>

        <button
          onClick={() => navigate("/student/activities")}
          className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition ${
            isDark
              ? "text-blue-400 hover:bg-slate-700"
              : "text-blue-600 hover:bg-blue-50"
          }`}
        >
          View all
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 gap-2">
          <LoaderCircle size={20} className="animate-spin text-blue-600" />
          <p className={`text-xs ${subtextClass}`}>Loading activities...</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-12">
          <p className={`text-xs ${subtextClass}`}>No recent activities recorded yet.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {activities.map((activity) => {
            const style = getActivityStyle(activity);
            const Icon = style.icon;

            return (
              <div
                key={`${activity.activityType}-${activity.id}`}
                className={`flex items-start justify-between gap-3 p-3 rounded-xl border transition ${
                  isDark
                    ? "bg-slate-700/40 border-slate-700/80 hover:border-slate-600"
                    : "bg-slate-50 border-slate-100 hover:border-slate-200"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 ${style.iconBg} ${style.iconColor}`}
                  >
                    <Icon size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className={`text-xs sm:text-sm font-semibold truncate ${headingClass}`}>
                      {activity.title}
                    </p>

                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className={`text-[11px] font-medium ${style.statusColor}`}>
                        {style.status}
                      </span>
                      <span className="text-slate-400 text-[10px]">•</span>
                      <span className="text-slate-400 text-[11px]">
                        {formatDate(activity.activityDate)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
