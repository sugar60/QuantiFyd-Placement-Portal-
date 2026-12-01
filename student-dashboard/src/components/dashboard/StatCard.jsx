import { useTheme } from "../../context/ThemeContext";

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconBg,
  valueColor,
  badgeClass,
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className={`rounded-2xl border shadow-xs p-5 flex justify-between items-center hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 ${
        isDark
          ? "bg-slate-800 border-slate-700"
          : "bg-white border-slate-200"
      }`}
    >
      <div>
        <h3
          className={`text-xs sm:text-sm font-medium ${
            isDark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          {title}
        </h3>
        <h2
          className={`text-2xl sm:text-3xl font-bold mt-2 tracking-tight ${valueColor}`}
        >
          {value}
        </h2>

        <span
          className={`inline-block mt-3 px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${badgeClass}`}
        >
          {subtitle}
        </span>
      </div>
      <div className={`${iconBg} p-3 sm:p-3.5 rounded-xl text-white shrink-0 shadow-xs`}>
        {icon}
      </div>
    </div>
  );
}
