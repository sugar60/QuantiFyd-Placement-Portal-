import { useEffect, useState } from "react";

import {
  Bell,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Settings as SettingsIcon,
  BookOpen,
  ClipboardList,
  CalendarDays,
  Briefcase,
  ListChecks,
  Check,
  Sun,
  Moon,
  Palette,
} from "lucide-react";

import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

const API_URL = "http://localhost:5000/api/student/notification-preferences";

const defaultNotifications = {
  studentActivity: true,
  courseUpdates: true,
  assessmentUpdates: true,
  eventUpdates: false,
  placementUpdates: true,
};

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  const [notifications, setNotifications] = useState(defaultNotifications);

  const [loading, setLoading] = useState(true);

  // Tracks which particular toggle is being saved
  const [savingKey, setSavingKey] = useState(null);

  const saving = savingKey !== null;

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  // Fetch notification preferences when page loads
  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load notification preferences.",
          );
        }

        setNotifications({
          ...defaultNotifications,
          ...data.preferences,
        });
      } catch (error) {
        setMessage({
          type: "error",
          text: error.message,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  // Update notification preference
  const toggleNotification = async (key) => {
    // Prevent another request while one is already saving
    if (savingKey !== null) return;

    const previousNotifications = { ...notifications };

    const updatedNotifications = {
      ...notifications,
      [key]: !notifications[key],
    };

    // Update UI immediately
    setNotifications(updatedNotifications);

    // Only mark the clicked toggle as saving
    setSavingKey(key);

    setMessage({ type: "", text: "" });

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedNotifications),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save notification preferences.",
        );
      }

      setMessage({
        type: "success",
        text: "Notification preferences saved successfully.",
      });
    } catch (error) {
      // Restore previous state if API request fails
      setNotifications(previousNotifications);

      setMessage({
        type: "error",
        text: error.message,
      });
    } finally {
      setSavingKey(null);
    }
  };

  // Notification options
  const notificationOptions = [
    {
      key: "studentActivity",
      title: "Student Activity Updates",
      description:
        "Receive updates related to your daily activities and verification progress.",
      icon: ListChecks,
      iconColor: "text-blue-600 bg-blue-50 border border-blue-100",
    },
    {
      key: "courseUpdates",
      title: "Course Updates",
      description:
        "Get notified about course enrolments, module progression, and completion certificates.",
      icon: BookOpen,
      iconColor: "text-violet-600 bg-violet-50 border border-violet-100",
    },
    {
      key: "assessmentUpdates",
      title: "Assessment Reminders",
      description:
        "Receive timely reminders about scheduled assessments and approaching deadlines.",
      icon: ClipboardList,
      iconColor: "text-rose-600 bg-rose-50 border border-rose-100",
    },
    {
      key: "eventUpdates",
      title: "Campus Events & Hackathons",
      description:
        "Stay informed about campus workshops, guest lectures, hackathons, and registrations.",
      icon: CalendarDays,
      iconColor: "text-amber-600 bg-amber-50 border border-amber-100",
    },
    {
      key: "placementUpdates",
      title: "Placement Drive Alerts",
      description:
        "Get instant notifications whenever new placement drives and job opportunities open.",
      icon: Briefcase,
      iconColor: "text-emerald-600 bg-emerald-50 border border-emerald-100",
    },
  ];

  const enabledCount = Object.values(notifications).filter(Boolean).length;

  // Reusable card styling
  const cardClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";

  const descriptionClass = isDark ? "text-slate-400" : "text-slate-500";

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <BackButton to="/student" />

      {/* ================= HERO BANNER ================= */}
      <div
        className={`relative overflow-hidden rounded-3xl shadow-lg text-white transition-all duration-300 ${
          isDark
            ? "bg-linear-to-br from-slate-900 via-slate-800 to-blue-950 border border-slate-700/80"
            : "bg-linear-to-br from-blue-600 via-blue-600 to-indigo-700"
        }`}
      >
        {/* Decorative background shapes */}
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
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-md shrink-0 transition-colors duration-300 ${
                  isDark
                    ? "bg-slate-800 text-blue-400 border border-slate-700"
                    : "bg-white text-blue-600"
                }`}
              >
                <SettingsIcon size={32} className="sm:w-9 sm:h-9" />
              </div>

              <div>
                <p
                  className={`text-xs sm:text-sm font-medium mb-1 transition-colors duration-300 ${
                    isDark ? "text-blue-300" : "text-blue-100"
                  }`}
                >
                  Account & Alert Preferences
                </p>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Settings
                </h1>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-xs transition-colors duration-300 ${
                      isDark
                        ? "bg-slate-800/80 text-slate-300 border border-slate-700"
                        : "bg-white/15 text-white border border-white/20"
                    }`}
                  >
                    Customize your notifications and appearance
                  </span>

                  {!loading && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md transition-colors duration-300 ${
                        isDark
                          ? "bg-blue-500/20 text-blue-300 border border-blue-400/30"
                          : "bg-white/20 text-white border border-white/30"
                      }`}
                    >
                      <Bell size={13} />
                      {enabledCount} of {notificationOptions.length} Alerts
                      Active
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Save indicator */}
            <div className="self-start md:self-auto">
              {saving ? (
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-medium backdrop-blur-md transition-colors duration-300 ${
                    isDark
                      ? "bg-blue-500/20 border border-blue-400/30 text-blue-200"
                      : "bg-white/20 border border-white/30 text-white"
                  }`}
                >
                  <LoaderCircle
                    size={14}
                    className="animate-spin text-current"
                  />
                  Saving changes...
                </div>
              ) : (
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-medium backdrop-blur-md transition-colors duration-300 ${
                    isDark
                      ? "bg-slate-800/80 border border-slate-700 text-slate-300"
                      : "bg-white/10 border border-white/20 text-blue-100"
                  }`}
                >
                  <Check size={14} className="text-emerald-400" />
                  Auto-sync enabled
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================= STATUS MESSAGES ================= */}
      {message.text && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-2xl border p-4 shadow-xs ${
            message.type === "success"
              ? isDark
                ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                : "bg-emerald-50 border-emerald-200 text-emerald-800"
              : isDark
                ? "bg-rose-950/40 border-rose-800 text-rose-300"
                : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2
              size={20}
              className="text-emerald-500 shrink-0 mt-0.5"
            />
          ) : (
            <AlertCircle size={20} className="text-rose-500 shrink-0 mt-0.5" />
          )}

          <div className="flex-1">
            <p className="text-sm font-semibold">
              {message.type === "success"
                ? "Preferences Updated"
                : "Error Occurred"}
            </p>

            <p className="text-xs mt-0.5 opacity-90">{message.text}</p>
          </div>
        </div>
      )}

      {/* ================= APPEARANCE SETTINGS ================= */}
      <div className={`rounded-3xl border shadow-xs p-6 sm:p-7 ${cardClass}`}>
        <div className="flex items-center gap-3 pb-5 border-b border-slate-200 dark:border-slate-700">
          <div className="w-10 h-10 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0 border border-violet-100">
            <Palette size={20} />
          </div>

          <div>
            <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
              Appearance
            </h2>

            <p className={`text-xs mt-0.5 ${descriptionClass}`}>
              Customize how your student dashboard looks.
            </p>
          </div>
        </div>

        <div className="pt-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h3 className={`text-sm font-bold ${headingClass}`}>
                Dashboard Theme
              </h3>

              <p className={`text-xs mt-1 ${descriptionClass}`}>
                Choose the appearance that feels comfortable to you.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
              {/* Light Mode */}
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-pressed={!isDark}
                className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-semibold transition-all ${
                  !isDark
                    ? "bg-blue-600 text-white border-blue-600 shadow-md"
                    : "bg-slate-700 text-slate-300 border-slate-600 hover:bg-slate-600"
                }`}
              >
                <Sun size={18} />
                Light
              </button>

              {/* Dark Mode */}
              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-pressed={isDark}
                className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-semibold transition-all ${
                  isDark
                    ? "bg-blue-600 text-white border-blue-600 shadow-md"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Moon size={18} />
                Dark
              </button>
            </div>
          </div>

          <div
            className={`mt-5 flex items-center gap-3 p-4 rounded-2xl ${
              isDark ? "bg-slate-700/60" : "bg-blue-50"
            }`}
          >
            {isDark ? (
              <Moon size={19} className="text-blue-400 shrink-0" />
            ) : (
              <Sun size={19} className="text-amber-500 shrink-0" />
            )}

            <p
              className={`text-xs ${
                isDark ? "text-slate-300" : "text-blue-800"
              }`}
            >
              {isDark
                ? "Dark Mode is currently active. Your preference is saved automatically."
                : "Light Mode is currently active. Your preference is saved automatically."}
            </p>
          </div>
        </div>
      </div>

      {/* ================= NOTIFICATION PREFERENCES ================= */}
      <div className={`rounded-3xl border shadow-xs p-6 sm:p-7 ${cardClass}`}>
        {/* Section Header */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b ${
            isDark ? "border-slate-700" : "border-slate-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                isDark
                  ? "bg-blue-950 text-blue-400 border-blue-900"
                  : "bg-blue-50 text-blue-600 border-blue-100"
              }`}
            >
              <Bell size={20} />
            </div>

            <div>
              <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
                Notification Preferences
              </h2>

              <p className={`text-xs mt-0.5 ${descriptionClass}`}>
                Toggle the types of updates and reminders delivered to your
                account.
              </p>
            </div>
          </div>

          <span
            className={`text-xs font-semibold px-3 py-1.5 rounded-full self-start sm:self-auto ${
              isDark
                ? "bg-slate-700 border border-slate-600 text-slate-300"
                : "bg-slate-50 border border-slate-200 text-slate-600"
            }`}
          >
            {enabledCount} Active
          </span>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <LoaderCircle size={28} className="animate-spin text-blue-600" />

            <p className={`text-sm font-medium ${descriptionClass}`}>
              Loading your preferences...
            </p>
          </div>
        ) : (
          <div
            className={`divide-y ${
              isDark ? "divide-slate-700" : "divide-slate-100"
            }`}
          >
            {notificationOptions.map((option) => {
              const Icon = option.icon;
              const isEnabled = Boolean(notifications[option.key]);
              const isSavingThisToggle = savingKey === option.key;

              return (
                <div
                  key={option.key}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 px-2 sm:px-3 rounded-2xl transition-colors ${
                    isDark ? "hover:bg-slate-700/40" : "hover:bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`p-3 rounded-2xl shrink-0 ${option.iconColor}`}
                    >
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`text-sm font-bold ${headingClass}`}>
                          {option.title}
                        </h3>

                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            isEnabled
                              ? isDark
                                ? "bg-emerald-950 text-emerald-300 border-emerald-800"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : isDark
                                ? "bg-slate-700 text-slate-400 border-slate-600"
                                : "bg-slate-100 text-slate-500 border-slate-200"
                          }`}
                        >
                          {isEnabled ? "Enabled" : "Muted"}
                        </span>
                      </div>

                      <p
                        className={`text-xs mt-1 leading-relaxed ${descriptionClass}`}
                      >
                        {option.description}
                      </p>
                    </div>
                  </div>

                  {/* Notification Toggle */}
                  <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isEnabled}
                      aria-label={option.title}
                      disabled={saving}
                      onClick={() => toggleNotification(option.key)}
                      className={`relative inline-flex h-6 w-12 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                        isEnabled ? "bg-blue-600" : "bg-slate-400"
                      } ${
                        isSavingThisToggle
                          ? "opacity-60 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-200 ${
                          isEnabled ? "translate-x-6" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= SECURITY & ACCOUNT INFO ================= */}
      <div
        className={`rounded-3xl border shadow-xs p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${cardClass}`}
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
              isDark
                ? "bg-emerald-950 text-emerald-400 border-emerald-900"
                : "bg-emerald-50 text-emerald-600 border-emerald-100"
            }`}
          >
            <ShieldCheck size={24} />
          </div>

          <div>
            <h3 className={`text-sm font-bold ${headingClass}`}>
              Account Security & Protection
            </h3>

            <p className={`text-xs mt-0.5 leading-relaxed ${descriptionClass}`}>
              Your profile is secured with encrypted token authentication.
              Preferences are synced across all active sessions.
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold self-stretch sm:self-auto justify-center ${
            isDark
              ? "bg-slate-700 border-slate-600 text-slate-300"
              : "bg-slate-50 border-slate-100 text-slate-600"
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Active Session Secured
        </div>
      </div>
    </div>
  );
}
