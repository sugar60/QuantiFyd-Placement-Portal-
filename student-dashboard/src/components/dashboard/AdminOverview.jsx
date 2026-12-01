import {
  Users,
  BookOpen,
  ClipboardList,
  GraduationCap,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function AdminOverview({ stats = {}, loadingStats = false }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const totalStudents = Number(stats?.totalStudents || 0);
  const totalCourses = Number(stats?.totalCourses || 0);
  const totalAssessments = Number(stats?.totalAssessments || 0);
  const totalFaculty = Number(stats?.totalFaculty || 0);

  const overviewItems = [
    {
      title: "Students",
      value: totalStudents,
      description: "Enrolled & active learners",
      Icon: Users,
      to: "/admin/students",
      color: "blue",
      badge: "Learners",
    },
    {
      title: "Courses",
      value: totalCourses,
      description: "Available courses",
      Icon: BookOpen,
      to: "/admin/courses",
      color: "blue",
      badge: "Catalog",
    },
    {
      title: "Assessments",
      value: totalAssessments,
      description: "Active assessments",
      Icon: ClipboardList,
      to: "/admin/assessments",
      color: "blue",
      badge: "Testing",
    },
    {
      title: "Faculty",
      value: totalFaculty,
      description: "Registered faculty",
      Icon: GraduationCap,
      to: "/admin/faculty",
      color: "blue",
      badge: "Staff",
    },
  ];

  const totalSum =
    totalStudents + totalCourses + totalAssessments + totalFaculty;

  const cardClass = isDark
    ? "bg-slate-800/90 border-slate-700/80 shadow-slate-950/20"
    : "bg-white border-slate-200/90 shadow-slate-100";

  const headingClass = isDark ? "text-slate-100" : "text-slate-900";
  const mutedClass = isDark ? "text-slate-400" : "text-slate-500";

  const getColorStyles = (color) => {
    switch (color) {
      case "blue":
        return {
          iconBg: isDark
            ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
            : "bg-blue-50 text-blue-600 border border-blue-100",
          badge: isDark
            ? "bg-blue-500/15 text-blue-400"
            : "bg-blue-50 text-blue-700",
        };
      case "blue":
        return {
          iconBg: isDark
            ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
            : "bg-blue-50 text-blue-600 border border-blue-100",
          badge: isDark
            ? "bg-blue-500/15 text-blue-400"
            : "bg-blue-50 text-blue-700",
        };
      case "blue":
        return {
          iconBg: isDark
            ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
            : "bg-blue-50 text-blue-600 border border-blue-100",
          badge: isDark
            ? "bg-blue-500/15 text-blue-400"
            : "bg-blue-50 text-blue-700",
        };
      case "blue":
      default:
        return {
          iconBg: isDark
            ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
            : "bg-blue-50 text-blue-600 border border-blue-100",
          badge: isDark
            ? "bg-blue-500/15 text-blue-400"
            : "bg-blue-50 text-blue-700",
        };
    }
  };

  return (
    <div
      className={`rounded-2xl border shadow-sm p-6 sm:p-7 transition-all duration-300 relative overflow-hidden h-full flex flex-col justify-between ${cardClass}`}
    >
      {/* Decorative ambient background glow */}
      <div
        className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-20 dark:opacity-10 bg-indigo-500"
        aria-hidden="true"
      />

      <div className="flex flex-col flex-1 min-h-0">
        {/* Header section */}
        <div className="flex items-center justify-between gap-3 mb-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${
                isDark
                  ? "bg-linear-to-br from-indigo-500/20 to-blue-500/10 text-indigo-400 border border-indigo-500/20"
                  : "bg-linear-to-br from-indigo-50 to-blue-50 text-indigo-600 border border-indigo-100"
              }`}
            >
              <TrendingUp size={22} />
            </div>

            <div>
              <h2
                className={`text-lg font-bold tracking-tight ${headingClass}`}
              >
                Portal Overview
              </h2>
              <p className={`text-xs sm:text-sm mt-0.5 ${mutedClass}`}>
                Resource breakdown & quick management
              </p>
            </div>
          </div>

          <div
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium ${
              isDark
                ? "bg-slate-900/40 border-slate-700/60 text-slate-300"
                : "bg-slate-50 border-slate-200/80 text-slate-600"
            }`}
          ></div>
        </div>

        {/* Overview Metric Items */}
        <div className="space-y-2.5 flex-1 flex flex-col justify-between relative z-10">
          {overviewItems.map((item) => {
            const Icon = item.Icon;
            const styles = getColorStyles(item.color);
            const percent =
              totalSum > 0 ? Math.round((item.value / totalSum) * 100) : 0;

            return (
              <Link
                key={item.title}
                to={item.to}
                className={`group flex items-center gap-3.5 p-3 rounded-xl border transition-all duration-200 flex-1 ${
                  isDark
                    ? "bg-slate-900/40 border-slate-700/60 hover:bg-slate-700/50 hover:border-slate-600"
                    : "bg-slate-50/70 border-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-sm"
                }`}
              >
                {/* Icon Container */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${styles.iconBg}`}
                >
                  <Icon size={19} />
                </div>

                {/* Title, Badge & Description */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-semibold truncate ${
                        isDark
                          ? "text-slate-200 group-hover:text-white"
                          : "text-slate-800 group-hover:text-blue-600"
                      } transition-colors`}
                    >
                      {item.title}
                    </span>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${styles.badge}`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <p className={`text-xs mt-0.5 truncate ${mutedClass}`}>
                    {item.description}
                  </p>
                </div>

                {/* Numerical Value & Navigate arrow */}
                <div className="flex items-center gap-2 text-right shrink-0">
                  <div>
                    <p
                      className={`text-base font-bold tracking-tight ${headingClass}`}
                    >
                      {loadingStats
                        ? "..."
                        : item.value.toLocaleString("en-IN")}
                    </p>
                    <p className={`text-[10px] font-medium ${mutedClass}`}>
                      {loadingStats ? "" : `${percent}% share`}
                    </p>
                  </div>

                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity ${
                      isDark
                        ? "bg-slate-700/80 text-slate-300"
                        : "bg-slate-200/70 text-slate-700"
                    }`}
                  >
                    <ArrowUpRight size={13} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer Summary Bar */}
      <div
        className={`mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs relative z-10 ${
          isDark ? "border-slate-700/80" : "border-slate-100"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className={mutedClass}>System operational • Auto-synced</span>
        </div>

        <span className={`font-medium ${mutedClass}`}>
          Total recorded units:{" "}
          <strong className={headingClass}>
            {loadingStats ? "..." : totalSum.toLocaleString("en-IN")}
          </strong>
        </span>
      </div>
    </div>
  );
}
