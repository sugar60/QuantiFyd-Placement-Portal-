import { useTheme } from "../../context/ThemeContext";

export default function AdminStatCard({ title, value, description, Icon }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className={`group rounded-2xl p-6 border shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${
        isDark
          ? "bg-slate-800 border-slate-700 hover:border-blue-500/50 hover:shadow-blue-950/30"
          : "bg-white border-slate-200 hover:shadow-lg"
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        {/* Content */}
        <div className="min-w-0">
          <p
            className={`text-sm font-medium ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {title}
          </p>

          <h2
            className={`text-3xl font-bold mt-2 tracking-tight ${
              isDark ? "text-white" : "text-slate-900"
            }`}
          >
            {value}
          </h2>

          <p
            className={`text-xs mt-2 ${
              isDark ? "text-slate-400" : "text-slate-400"
            }`}
          >
            {description}
          </p>
        </div>

        {/* Icon */}
        <div
          className={`shrink-0 w-12 h-12 flex items-center justify-center rounded-xl transition-colors duration-300 ${
            isDark
              ? "bg-blue-500/15 group-hover:bg-blue-600"
              : "bg-blue-50 group-hover:bg-blue-600"
          }`}
        >
          <Icon
            size={23}
            className={`transition-colors duration-300 ${
              isDark
                ? "text-blue-400 group-hover:text-white"
                : "text-blue-600 group-hover:text-white"
            }`}
          />
        </div>
      </div>

      {/* Bottom accent */}
      <div
        className={`mt-5 h-1 w-10 rounded-full group-hover:w-full transition-all duration-500 ${
          isDark ? "bg-blue-500" : "bg-blue-600"
        }`}
      />
    </div>
  );
}
