import { useTheme } from "../../context/ThemeContext";

export default function WelcomeBanner({ name }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const displayName = name || "Student";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div
      className={`relative overflow-hidden rounded-3xl shadow-lg mb-6 transition-all duration-300 text-white ${
        isDark
          ? "bg-linear-to-br from-slate-900 via-slate-800 to-blue-950 border border-slate-700/80"
          : "bg-linear-to-br from-blue-600 via-blue-600 to-indigo-700"
      }`}
    >
      {/* Decorative ambient glow & shapes */}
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
            {/* Avatar block */}
            <div
              className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-md transition-colors duration-300 ${
                isDark
                  ? "bg-slate-800 text-blue-400 border border-slate-700"
                  : "bg-white text-blue-600"
              }`}
            >
              <span className="text-2xl sm:text-3xl font-extrabold">
                {initial}
              </span>
            </div>

            <div>
              <p
                className={`text-xs sm:text-sm font-medium mb-1 transition-colors duration-300 ${
                  isDark ? "text-blue-300" : "text-blue-100"
                }`}
              >
                Welcome back to QuantiFyd!
              </p>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Welcome, {displayName}
              </h1>

              <p
                className={`mt-1.5 text-xs sm:text-sm max-w-xl leading-relaxed hidden sm:block transition-colors duration-300 ${
                  isDark ? "text-slate-300" : "text-blue-50/90"
                }`}
              >
                Keep tracking your progress, upload your latest achievements,
                and stay placement ready.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
