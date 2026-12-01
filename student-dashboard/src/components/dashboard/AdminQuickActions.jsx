import { useNavigate } from "react-router-dom";
import {
  UserPlus,
  BookPlus,
  ClipboardList,
  FileCheck,
  ArrowUpRight,
  Zap,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function AdminQuickActions() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const actions = [
    {
      title: "Add Student",
      description: "Register learner",
      Icon: UserPlus,
      path: "/admin/students",
    },
    {
      title: "Create Course",
      description: "Add new program",
      Icon: BookPlus,
      path: "/admin/courses/create",
    },
    {
      title: "Assessments",
      description: "Manage tests",
      Icon: ClipboardList,
      path: "/admin/assessments",
    },
    {
      title: "Documents",
      description: "Verify records",
      Icon: FileCheck,
      path: "/admin/documents",
    },
  ];

  const cardClass = isDark
    ? "bg-slate-800/90 border-slate-700/80 shadow-slate-950/20"
    : "bg-white border-slate-200/90 shadow-slate-100";

  const headingClass = isDark ? "text-slate-100" : "text-slate-900";
  const mutedClass = isDark ? "text-slate-400" : "text-slate-500";

  return (
    <div
      className={`h-full rounded-2xl border shadow-sm p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${cardClass}`}
    >
      {/* Decorative ambient background glow */}
      <div
        className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-20 dark:opacity-10 bg-blue-500"
        aria-hidden="true"
      />

      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isDark
                  ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
                  : "bg-blue-50 text-blue-600 border border-blue-100"
              }`}
            >
              <Zap size={20} />
            </div>
            <div>
              <h2 className={`text-lg font-bold tracking-tight ${headingClass}`}>
                Quick Actions
              </h2>
              <p className={`text-xs mt-0.5 ${mutedClass}`}>
                Frequently used management shortcuts
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 items-stretch relative z-10">
          {actions.map(({ title, description, Icon, path }) => (
            <button
              key={title}
              type="button"
              onClick={() => navigate(path)}
              className={`group flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                isDark
                  ? "bg-slate-900/40 border-slate-700/60 hover:bg-slate-700/50 hover:border-slate-600"
                  : "bg-slate-50/70 border-slate-100 hover:bg-white hover:border-blue-200 hover:shadow-sm"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${
                  isDark
                    ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
                    : "bg-blue-50 text-blue-600 border border-blue-100"
                }`}
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-semibold truncate ${
                    isDark
                      ? "text-slate-100 group-hover:text-blue-400"
                      : "text-slate-800 group-hover:text-blue-600"
                  } transition-colors`}
                >
                  {title}
                </p>
                <p className={`mt-0.5 text-xs truncate ${mutedClass}`}>
                  {description}
                </p>
              </div>

              <ArrowUpRight
                size={15}
                className="shrink-0 text-slate-400 group-hover:text-blue-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </button>
          ))}
        </div>
      </div>

      <div
        className={`mt-4 pt-3 border-t flex items-center justify-between text-xs relative z-10 ${
          isDark ? "border-slate-700/80" : "border-slate-100"
        }`}
      >
        <span className={mutedClass}>Direct administrative shortcuts</span>
        <span className="font-medium text-blue-500">Fast Access</span>
      </div>
    </div>
  );
}
