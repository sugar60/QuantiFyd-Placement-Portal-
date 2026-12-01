import { useTheme } from "../../context/ThemeContext";

export default function DashboardFooter() {
  const currentYear = new Date().getFullYear();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <footer
      className={`mt-auto border-t transition-colors duration-300 px-6 py-4 relative z-20 ${
        isDark
          ? "border-slate-800/80 bg-slate-900/90 text-slate-400 backdrop-blur-md"
          : "border-slate-200/80 bg-white/90 text-slate-500 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <p className="text-center sm:text-left">
          © {currentYear}{" "}
          <span className="font-semibold text-blue-600 dark:text-blue-400">
            QuantiFyd
          </span>
          . All rights reserved.
        </p>

        <p className="text-center sm:text-right text-slate-400 dark:text-slate-500">
          UPES × QuantiFyd
          <span className="mx-2">•</span>
          Placement Readiness Portal
        </p>
      </div>
    </footer>
  );
}
