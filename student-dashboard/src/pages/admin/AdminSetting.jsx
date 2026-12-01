import { useTheme } from "../../context/ThemeContext";
import { useNotifications } from "../../context/NotificationContext";

import {
  Settings,
  Palette,
  Bell,
  Sun,
  Moon,
  UserRound,
  ChevronRight,
  RotateCcw,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import BackButton from "../../components/dashboard/BackButton";

const DEFAULT_PREFERENCES = {
  studentActivity: true,
  courseUpdates: true,
  assessmentUpdates: true,
  eventUpdates: false,
};

export default function AdminSetting() {
  const navigate = useNavigate();

  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  // Get notification preferences and functions from the shared context.
  const { preferences, updatePreference, resetPreferences } =
    useNotifications();

  // Update notification preferences in the context.
  const handleNotificationChange = (key) => {
    updatePreference(key, !preferences[key]);
  };

  // Reset theme and notification preferences.
  const handleReset = () => {
    setTheme("light");
    resetPreferences();
  };

  const Toggle = ({ enabled, onChange, label }) => (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-4 focus:ring-blue-500/20 ${
        enabled ? "bg-blue-600" : isDark ? "bg-slate-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          enabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );

  const SettingRow = ({ title, description, settingKey }) => (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <h3
          className={`text-sm font-medium ${
            isDark ? "text-slate-200" : "text-slate-700"
          }`}
        >
          {title}
        </h3>

        <p
          className={`mt-1 text-xs ${
            isDark ? "text-slate-400" : "text-slate-400"
          }`}
        >
          {description}
        </p>
      </div>

      <Toggle
        enabled={Boolean(preferences[settingKey])}
        label={title}
        onChange={() => handleNotificationChange(settingKey)}
      />
    </div>
  );

  const sectionClass = `rounded-2xl border p-5 shadow-sm transition-colors sm:p-6 ${
    isDark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white"
  }`;

  const sectionHeaderClass = `flex items-center gap-3 border-b pb-4 ${
    isDark ? "border-slate-700" : "border-slate-100"
  }`;

  const iconContainerClass = `flex h-10 w-10 items-center justify-center rounded-xl ${
    isDark ? "bg-blue-500/15 text-blue-400" : "bg-blue-50 text-blue-600"
  }`;

  const sectionTitleClass = `font-semibold ${
    isDark ? "text-white" : "text-slate-800"
  }`;

  const descriptionClass = `text-xs ${
    isDark ? "text-slate-400" : "text-slate-400"
  }`;

  const settingButtonClass = `flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors ${
    isDark
      ? "border-slate-700 hover:border-blue-500/50 hover:bg-slate-700/60"
      : "border-slate-200 hover:border-blue-200 hover:bg-blue-50/50"
  }`;

  const optionBaseClass =
    "flex items-center gap-3 rounded-xl border p-4 text-left transition-colors";

  return (
    <div
      className={`min-h-full space-y-6 pb-8 transition-colors duration-200 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <BackButton to="/admin" />

      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Settings size={23} className="text-blue-600" />

            <h1
              className={`text-2xl font-bold ${
                isDark ? "text-white" : "text-slate-800"
              }`}
            >
              Settings
            </h1>
          </div>

          <p
            className={`mt-1 text-sm ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Manage your dashboard preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className={`inline-flex items-center justify-center gap-2 self-start rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
            isDark
              ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      {/* Appearance */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className={iconContainerClass}>
            <Palette size={19} />
          </div>

          <div>
            <h2 className={sectionTitleClass}>Appearance</h2>

            <p className={descriptionClass}>
              Choose your preferred dashboard theme.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Light Mode */}
          <button
            type="button"
            aria-pressed={theme === "light"}
            onClick={() => setTheme("light")}
            className={`${optionBaseClass} ${
              theme === "light"
                ? isDark
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-blue-500 bg-blue-50/50"
                : isDark
                  ? "border-slate-700 hover:border-slate-500"
                  : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <Sun
              size={21}
              className={theme === "light" ? "text-blue-600" : "text-slate-400"}
            />

            <div>
              <p
                className={`text-sm font-medium ${
                  isDark ? "text-slate-200" : "text-slate-700"
                }`}
              >
                Light Mode
              </p>

              <p className={descriptionClass}>Bright and clean</p>
            </div>

            {theme === "light" && (
              <span className="ml-auto h-2.5 w-2.5 rounded-full bg-blue-600" />
            )}
          </button>

          {/* Dark Mode */}
          <button
            type="button"
            aria-pressed={theme === "dark"}
            onClick={() => setTheme("dark")}
            className={`${optionBaseClass} ${
              theme === "dark"
                ? isDark
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-blue-500 bg-blue-50/50"
                : isDark
                  ? "border-slate-700 hover:border-slate-500"
                  : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <Moon
              size={21}
              className={theme === "dark" ? "text-blue-500" : "text-slate-400"}
            />

            <div>
              <p
                className={`text-sm font-medium ${
                  isDark ? "text-slate-200" : "text-slate-700"
                }`}
              >
                Dark Mode
              </p>

              <p className={descriptionClass}>Comfortable in low light</p>
            </div>

            {theme === "dark" && (
              <span className="ml-auto h-2.5 w-2.5 rounded-full bg-blue-600" />
            )}
          </button>
        </div>
      </section>

      {/* Notifications */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className={iconContainerClass}>
            <Bell size={19} />
          </div>

          <div>
            <h2 className={sectionTitleClass}>Notifications</h2>

            <p className={descriptionClass}>
              Manage your notification preferences.
            </p>
          </div>
        </div>

        <div
          className={`divide-y ${
            isDark ? "divide-slate-700" : "divide-slate-100"
          }`}
        >
          <SettingRow
            title="Student Activity"
            description="Updates about student accounts and activity."
            settingKey="studentActivity"
          />

          <SettingRow
            title="Course Updates"
            description="Updates about courses and learning content."
            settingKey="courseUpdates"
          />

          <SettingRow
            title="Assessment Updates"
            description="Updates about assessments and results."
            settingKey="assessmentUpdates"
          />

          <SettingRow
            title="Event Updates"
            description="Updates about upcoming events."
            settingKey="eventUpdates"
          />
        </div>
      </section>

      {/* Account */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className={iconContainerClass}>
            <UserRound size={19} />
          </div>

          <div>
            <h2 className={sectionTitleClass}>Account</h2>

            <p className={descriptionClass}>
              Manage your administrator profile.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/profile")}
          className={`mt-4 ${settingButtonClass}`}
        >
          <div>
            <p
              className={`text-sm font-medium ${
                isDark ? "text-slate-200" : "text-slate-700"
              }`}
            >
              My Profile
            </p>

            <p className={`mt-1 ${descriptionClass}`}>
              Update your name, email, and password.
            </p>
          </div>

          <ChevronRight
            size={19}
            className={isDark ? "text-slate-500" : "text-slate-400"}
          />
        </button>
      </section>

      <p className={descriptionClass}>QuantiFyd · Administrator Preferences</p>
    </div>
  );
}
