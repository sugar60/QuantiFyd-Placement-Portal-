import { useTheme } from "../../context/ThemeContext";

export default function AdminWelcome() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className={`relative overflow-hidden rounded-3xl shadow-lg ${
        isDark
          ? "bg-linear-to-br from-slate-900 via-slate-800 to-blue-950 border border-slate-700"
          : "bg-linear-to-br from-slate-900 via-slate-800 to-blue-900"
      }`}
    >
      {/* Decorative glow */}
      <div
        className={`absolute -top-20 -right-16 w-64 h-64 rounded-full blur-3xl ${
          isDark ? "bg-blue-500/15" : "bg-blue-500/10"
        }`}
      />

      <div
        className={`absolute -bottom-24 left-1/3 w-64 h-64 rounded-full blur-3xl ${
          isDark ? "bg-indigo-500/15" : "bg-blue-400/10"
        }`}
      />

      {/* Decorative circles */}
      <div
        className={`absolute -top-16 -right-10 w-48 h-48 rounded-full border ${
          isDark ? "border-blue-400/10" : "border-blue-500/10"
        }`}
      />

      <div
        className={`absolute -top-6 right-2 w-32 h-32 rounded-full border ${
          isDark ? "border-indigo-300/10" : "border-blue-400/10"
        }`}
      />

      {/* Banner content */}
      <div className="relative px-6 py-8 md:px-8 md:py-10">
        <p className="text-blue-300 text-sm font-medium mb-2">
          QuantiFyd Admin Portal
        </p>

        <h1 className="text-3xl md:text-4xl font-bold text-white">
          Welcome back, Admin
        </h1>

        <p className="text-slate-300 mt-3 max-w-2xl">
          Manage students, courses, assessments, faculty, and placement
          activities from one place.
        </p>
      </div>
    </div>
  );
}
