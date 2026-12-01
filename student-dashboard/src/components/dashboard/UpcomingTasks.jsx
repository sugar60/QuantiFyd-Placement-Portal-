import { useEffect, useState } from "react";
import {
  Upload,
  Calendar,
  ChevronRight,
  ClipboardList,
  LoaderCircle,
  Clock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function UpcomingTasks() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/student/upcoming-tasks",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (response.ok && data.success) {
          setTasks(data.tasks || []);
        }
      } catch (error) {
        console.error("Failed to fetch upcoming tasks:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";

  const getTaskStyle = (type) => {
    switch (type) {
      case "document":
        return {
          icon: Upload,
          iconBg: isDark ? "bg-amber-500/15" : "bg-amber-100",
          iconColor: isDark ? "text-amber-400" : "text-amber-600",
          actionText: "Upload",
          fallbackUrl: "/student/upload",
        };

      case "assessment":
        return {
          icon: ClipboardList,
          iconBg: isDark ? "bg-rose-500/15" : "bg-rose-100",
          iconColor: isDark ? "text-rose-400" : "text-rose-600",
          actionText: "Start",
          fallbackUrl: "/student/assessment",
        };

      case "event":
        return {
          icon: Calendar,
          iconBg: isDark ? "bg-blue-500/15" : "bg-blue-100",
          iconColor: isDark ? "text-blue-400" : "text-blue-600",
          actionText: "View",
          fallbackUrl: "/student/events",
        };

      default:
        return {
          icon: Clock,
          iconBg: isDark ? "bg-slate-700" : "bg-slate-100",
          iconColor: isDark ? "text-slate-300" : "text-slate-600",
          actionText: "Open",
          fallbackUrl: "/student/activities",
        };
    }
  };

  const handleTaskClick = (task) => {
    const style = getTaskStyle(task.type);
    const destination = task.actionUrl || style.fallbackUrl;

    if (destination) {
      navigate(destination);
    }
  };

  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 transition-all duration-300 ${cardClass}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
            Upcoming Tasks
          </h2>
          <p className={`text-xs mt-0.5 ${subtextClass}`}>
            Action items and deadlines requiring your attention
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 gap-2">
          <LoaderCircle size={20} className="animate-spin text-blue-600" />
          <p className={`text-xs ${subtextClass}`}>Loading tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-12">
          <p className={`text-xs ${subtextClass}`}>
            All caught up! No pending tasks right now.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const style = getTaskStyle(task.type);
            const Icon = style.icon;

            return (
              <button
                type="button"
                key={task.id}
                onClick={() => handleTaskClick(task)}
                className={`w-full flex items-center justify-between text-left p-3.5 rounded-xl border transition-all ${
                  isDark
                    ? "bg-slate-700/40 border-slate-700/80 hover:bg-slate-700/70 hover:border-slate-600"
                    : "bg-slate-50 border-slate-100 hover:bg-slate-100/70 hover:border-slate-200"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 ${style.iconBg} ${style.iconColor}`}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`text-xs sm:text-sm font-semibold truncate ${headingClass}`}
                    >
                      {task.title}
                    </p>
                    <p className={`text-[11px] mt-0.5 ${subtextClass}`}>
                      {task.subtitle || "Pending item"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <span
                    className={`text-xs font-semibold ${isDark ? "text-blue-400" : "text-blue-600"}`}
                  >
                    {style.actionText}
                  </span>
                  <ChevronRight size={15} className="text-slate-400" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
