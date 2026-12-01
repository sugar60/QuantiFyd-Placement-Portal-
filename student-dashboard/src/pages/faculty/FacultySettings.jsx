import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sun,
  Moon,
  Palette,
  Bell,
  ShieldCheck,
  RotateCcw,
  UserRound,
  ChevronRight,
  CheckCircle,
  LogOut,
  Settings,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useNotifications } from "../../context/NotificationContext";

export default function FacultySettings() {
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
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-4 focus:ring-sky-500/20 cursor-pointer ${
        enabled ? "bg-sky-600" : isDark ? "bg-slate-600" : "bg-slate-300"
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
      title: "Student Activity Alerts",
      description:
        "Receive updates about student enrollments, document uploads, and submissions.",
    },
    {
      key: "courseUpdates",
      title: "Course & Syllabus Updates",
      description:
        "Get notified when course curriculums or lessons are updated.",
    },
    {
      key: "assessmentUpdates",
      title: "Assessment & Result Alerts",
      description:
        "Receive alerts for new assessment submissions and cohort evaluations.",
    },
    {
      key: "eventUpdates",
      title: "Campus Event Updates",
      description:
        "Stay informed about scheduled seminars, workshops, and academic events.",
    },
  ];

  return (
    <div
      className={`max-w-4xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold bg-slate-900 text-white border border-slate-700">
          <CheckCircle size={17} className="text-sky-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Settings size={22} className="text-sky-600 dark:text-sky-400" />
            <h1 className={`text-2xl font-bold ${textHead}`}>
              Faculty Settings
            </h1>
          </div>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Customize portal appearance, notification preferences, and account
            security.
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
                ? "bg-sky-950 text-sky-400 border-sky-900"
                : "bg-sky-50 text-sky-600 border-sky-100"
            }`}
          >
            <Palette size={20} />
          </div>
          <div>
            <h2 className={`text-base font-bold ${textHead}`}>
              Interface Theme
            </h2>
            <p className={`text-xs ${textSub}`}>
              Choose between Light Mode and Dark Mode interface styles.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            aria-pressed={!isDark}
            onClick={() => {
              setTheme("light");
              showToast("Switched to Light Mode");
            }}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              !isDark
                ? "border-sky-600 bg-sky-50/70"
                : "border-slate-700 hover:border-slate-500"
            }`}
          >
            <Sun
              size={20}
              className={!isDark ? "text-sky-600" : "text-slate-400"}
            />
            <div>
              <p className={`text-sm font-semibold ${textHead}`}>Light Mode</p>
              <p className={`text-xs ${textSub}`}>Bright and crisp workspace</p>
            </div>
            {!isDark && (
              <span className="ml-auto h-2.5 w-2.5 rounded-full bg-sky-600" />
            )}
          </button>

          <button
            type="button"
            aria-pressed={isDark}
            onClick={() => {
              setTheme("dark");
              showToast("Switched to Dark Mode");
            }}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              isDark
                ? "border-sky-500 bg-sky-500/10"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <Moon
              size={20}
              className={isDark ? "text-sky-400" : "text-slate-400"}
            />
            <div>
              <p className={`text-sm font-semibold ${textHead}`}>Dark Mode</p>
              <p className={`text-xs ${textSub}`}>Comfortable in low light</p>
            </div>
            {isDark && (
              <span className="ml-auto h-2.5 w-2.5 rounded-full bg-sky-500" />
            )}
          </button>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className={`rounded-2xl border p-6 sm:p-7 ${cardBg}`}>
        <div className={`flex items-center gap-3 pb-4 border-b ${dividerCls}`}>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isDark
                ? "bg-sky-950 text-sky-400 border-sky-900"
                : "bg-sky-50 text-sky-600 border-sky-100"
            }`}
          >
            <Bell size={20} />
          </div>
          <div>
            <h2 className={`text-base font-bold ${textHead}`}>
              Notification Preferences
            </h2>
            <p className={`text-xs ${textSub}`}>
              Toggle real-time portal notifications for your faculty account.
            </p>
          </div>
        </div>

        <div
          className={`divide-y ${isDark ? "divide-slate-700" : "divide-slate-100"}`}
        >
          {notificationRows.map((row) => (
            <div
              key={row.key}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div>
                <p className={`text-sm font-semibold ${textHead}`}>
                  {row.title}
                </p>
                <p className={`text-xs mt-0.5 ${textSub}`}>{row.description}</p>
              </div>
              <Toggle
                enabled={Boolean(preferences[row.key])}
                label={row.title}
                onChange={() => handleNotificationToggle(row.key, row.title)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Account & Profile Shortcut */}
      <section className={`rounded-2xl border p-6 sm:p-7 space-y-4 ${cardBg}`}>
        <div className={`flex items-center gap-3 pb-4 border-b ${dividerCls}`}>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isDark
                ? "bg-sky-950 text-sky-400 border-sky-900"
                : "bg-sky-50 text-sky-600 border-sky-100"
            }`}
          >
            <UserRound size={20} />
          </div>
          <div>
            <h2 className={`text-base font-bold ${textHead}`}>
              Account & Security
            </h2>
            <p className={`text-xs ${textSub}`}>
              Manage your personal profile, password, and active session.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/faculty/profile")}
          className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer ${
            isDark
              ? "border-slate-700 hover:border-sky-500/50 hover:bg-slate-700/50"
              : "border-slate-200 hover:border-sky-300 hover:bg-sky-50/40"
          }`}
        >
          <div>
            <p className={`text-sm font-semibold ${textHead}`}>
              Profile & Password Settings
            </p>
            <p className={`text-xs mt-0.5 ${textSub}`}>
              Update your name, email address, or change your account password.
            </p>
          </div>
          <ChevronRight
            size={18}
            className={isDark ? "text-slate-400" : "text-slate-500"}
          />
        </button>

        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border ${
            isDark
              ? "bg-slate-900/50 border-slate-700"
              : "bg-slate-50 border-slate-200/70"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <ShieldCheck size={19} />
            </div>
            <div>
              <p className={`text-sm font-semibold ${textHead}`}>
                Faculty Session Secured
              </p>
              <p className={`text-xs ${textSub}`}>
                Authenticated via JWT token • Role permissions verified
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition cursor-pointer shrink-0"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </section>
    </div>
  );
}
