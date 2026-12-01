import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sun,
  Moon,
  Palette,
  Bell,
  ShieldCheck,
  RotateCcw,
  CheckCircle,
  Settings,
  Briefcase,
  UserRound,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useNotifications } from "../../context/NotificationContext";

export default function PlacementSettings() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  const { preferences, updatePreference, resetPreferences } =
    useNotifications();

  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const handleNotificationToggle = async (key, label) => {
    const nextValue = !preferences[key];
    await updatePreference(key, nextValue);
    showToast(`${label} ${nextValue ? "enabled" : "disabled"}`);
  };

  const handleReset = async () => {
    setTheme("light");
    await resetPreferences();
    showToast("Settings reset to defaults");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/", { replace: true });
  };

  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";
  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";
  const dividerCls = isDark ? "border-slate-700" : "border-slate-100";

  const Toggle = ({ enabled, onChange, label }) => (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-4 focus:ring-indigo-500/20 cursor-pointer ${
        enabled ? "bg-indigo-600" : isDark ? "bg-slate-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          enabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );

  const notificationRows = [
    {
      key: "studentActivity",
      title: "Drive Registration Reminders",
      description:
        "Receive real-time alerts when candidates apply for placement openings.",
    },
    {
      key: "assessmentUpdates",
      title: "Corporate Shortlist & Interview Updates",
      description:
        "Get instant notifications on recruiter interview schedules and shortlist updates.",
    },
    {
      key: "courseUpdates",
      title: "Student PRDM Readiness Changes",
      description:
        "Alerts when candidates clear skill tiers and become placement qualified.",
    },
    {
      key: "eventUpdates",
      title: "Campus Talks & Placement Drives",
      description:
        "Stay informed about upcoming recruitment drives, pre-placement talks, and sessions.",
    },
  ];

  return (
    <div
      className={`max-w-4xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold bg-slate-900 text-white border border-slate-700">
          <CheckCircle size={17} className="text-indigo-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Settings size={22} className="text-indigo-600 dark:text-indigo-400" />
            <h1 className={`text-2xl font-bold ${textHead}`}>PlaceCOM Settings</h1>
          </div>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Customize portal appearance, recruitment notifications, and session security.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className={`inline-flex items-center justify-center gap-2 self-start rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            isDark
              ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          <RotateCcw size={15} />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Appearance / Theme */}
      <section className={`rounded-2xl border p-6 sm:p-7 ${cardBg}`}>
        <div className={`flex items-center gap-3 pb-4 border-b ${dividerCls}`}>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isDark
                ? "bg-indigo-950 text-indigo-400 border-indigo-900"
                : "bg-indigo-50 text-indigo-600 border-indigo-100"
            }`}
          >
            <Palette size={20} />
          </div>
          <div>
            <h2 className={`text-base font-bold ${textHead}`}>Portal Appearance</h2>
            <p className={`text-xs ${textSub}`}>
              Select your preferred color mode for the PlaceCOM placement portal.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-sm mt-5">
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
              !isDark
                ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                : "bg-slate-700/60 text-slate-300 border-slate-600 hover:bg-slate-700"
            }`}
          >
            <Sun size={18} />
            Light
          </button>

          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
              isDark
                ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Moon size={18} />
            Dark
          </button>
        </div>
      </section>

      {/* Recruitment Notification Preferences */}
      <section className={`rounded-2xl border p-6 sm:p-7 ${cardBg}`}>
        <div className={`flex items-center gap-3 pb-4 border-b ${dividerCls}`}>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isDark
                ? "bg-blue-950 text-blue-400 border-blue-900"
                : "bg-blue-50 text-blue-600 border-blue-100"
            }`}
          >
            <Bell size={20} />
          </div>
          <div>
            <h2 className={`text-base font-bold ${textHead}`}>
              Recruitment Notification Preferences
            </h2>
            <p className={`text-xs ${textSub}`}>
              Configure alerts for drive sign-ups, corporate shortlists, and candidate readiness.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-700/60 mt-2">
          {notificationRows.map(({ key, title, description }) => (
            <div
              key={key}
              className="flex items-center justify-between gap-4 py-4 first:pt-3 last:pb-1"
            >
              <div>
                <p className={`text-sm font-semibold ${textHead}`}>{title}</p>
                <p className={`text-xs mt-0.5 ${textSub}`}>{description}</p>
              </div>
              <Toggle
                label={title}
                enabled={Boolean(preferences[key])}
                onChange={() => handleNotificationToggle(key, title)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Account & Profile Shortcuts */}
      <section className={`rounded-2xl border p-6 sm:p-7 ${cardBg}`}>
        <div className={`flex items-center gap-3 pb-4 border-b ${dividerCls}`}>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isDark
                ? "bg-purple-950 text-purple-400 border-purple-900"
                : "bg-purple-50 text-purple-600 border-purple-100"
            }`}
          >
            <UserRound size={20} />
          </div>
          <div>
            <h2 className={`text-base font-bold ${textHead}`}>PlaceCOM Officer Profile</h2>
            <p className={`text-xs ${textSub}`}>
              Manage your officer credentials, designation, and portal password.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => navigate("/placement/profile")}
            className={`flex-1 flex items-center justify-between p-3.5 rounded-xl border text-sm font-medium transition cursor-pointer ${
              isDark
                ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <UserRound size={16} className="text-indigo-500" />
              <span>Edit Officer Profile & Password</span>
            </span>
            <ChevronRight size={16} className={textSub} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/placement/drives")}
            className={`flex-1 flex items-center justify-between p-3.5 rounded-xl border text-sm font-medium transition cursor-pointer ${
              isDark
                ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Briefcase size={16} className="text-emerald-500" />
              <span>Go to Active Drives</span>
            </span>
            <ChevronRight size={16} className={textSub} />
          </button>
        </div>
      </section>

      {/* Security & Session */}
      <section className={`rounded-2xl border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardBg}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h3 className={`text-sm font-bold ${textHead}`}>PlaceCOM Session Active</h3>
            <p className={`text-xs ${textSub}`}>
              Secure role-based session with encrypted JWT authentication.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900 transition-colors cursor-pointer"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </section>
    </div>
  );
}
