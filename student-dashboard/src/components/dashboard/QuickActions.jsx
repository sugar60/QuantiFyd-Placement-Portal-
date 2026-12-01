import {
  ChartColumn,
  Upload,
  GraduationCap,
  Calendar,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function QuickActions() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const actions = [
    {
      title: "View PRDM Score",
      icon: ChartColumn,
      iconBg: isDark ? "bg-blue-500/15" : "bg-blue-100",
      iconColor: isDark ? "text-blue-400" : "text-blue-600",
      path: "/student/prdm",
    },
    {
      title: "Upload Documents",
      icon: Upload,
      iconBg: isDark ? "bg-violet-500/15" : "bg-violet-100",
      iconColor: isDark ? "text-violet-400" : "text-violet-600",
      path: "/student/upload",
    },
    {
      title: "Browse Courses",
      icon: GraduationCap,
      iconBg: isDark ? "bg-amber-500/15" : "bg-orange-100",
      iconColor: isDark ? "text-amber-400" : "text-orange-600",
      path: "/student/courses",
    },
    {
      title: "View Events",
      icon: Calendar,
      iconBg: isDark ? "bg-emerald-500/15" : "bg-green-100",
      iconColor: isDark ? "text-emerald-400" : "text-green-600",
      path: "/student/events",
    },
  ];

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 mt-6 transition-all duration-300 ${cardClass}`}>
      {/* Header */}
      <div className="mb-4">
        <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
          Quick Actions
        </h2>
        <p className={`text-xs mt-0.5 ${subtextClass}`}>
          Frequently used shortcuts for your daily workflow
        </p>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <div
              key={action.title}
              onClick={() => navigate(action.path)}
              className={`rounded-2xl p-4 border flex items-center justify-between cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 ${
                isDark
                  ? "bg-slate-700/40 border-slate-700/80 hover:bg-slate-700/70 hover:border-slate-600"
                  : "bg-slate-50 border-slate-100 hover:bg-slate-100/70 hover:border-slate-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl ${action.iconBg} ${action.iconColor}`}>
                  <Icon size={20} />
                </div>

                <span
                  className={`text-xs sm:text-sm font-semibold ${headingClass}`}
                >
                  {action.title}
                </span>
              </div>

              <ChevronRight
                size={18}
                className={isDark ? "text-slate-400" : "text-slate-400"}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
