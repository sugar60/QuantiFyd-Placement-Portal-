import {
  Bell,
  BookOpen,
  ClipboardList,
  CalendarDays,
  UserRound,
  BriefcaseBusiness,
  Check,
  CheckCheck,
  Trash2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { useNotifications } from "../../context/NotificationContext";

const ICONS = {
  studentActivity: UserRound,
  courseUpdates: BookOpen,
  assessmentUpdates: ClipboardList,
  eventUpdates: CalendarDays,
  placementUpdates: BriefcaseBusiness,
};

const ICON_STYLES = {
  studentActivity: {
    light: "bg-purple-100 text-purple-600",
    dark: "bg-purple-500/20 text-purple-300",
  },
  courseUpdates: {
    light: "bg-blue-100 text-blue-600",
    dark: "bg-blue-500/20 text-blue-300",
  },
  assessmentUpdates: {
    light: "bg-amber-100 text-amber-600",
    dark: "bg-amber-500/20 text-amber-300",
  },
  eventUpdates: {
    light: "bg-green-100 text-green-600",
    dark: "bg-green-500/20 text-green-300",
  },
  placementUpdates: {
    light: "bg-indigo-100 text-indigo-600",
    dark: "bg-indigo-500/20 text-indigo-300",
  },
};

export default function NotificationDropdown({
  notifications: providedNotifications,
  onMarkAsRead,
  onMarkAllAsRead,
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const {
    notifications: contextNotifications,
    markAsRead: contextMarkAsRead,
    markAllAsRead: contextMarkAllAsRead,
    clearNotifications,
  } = useNotifications();

  const notifications = providedNotifications ?? contextNotifications;
  const markAsRead = onMarkAsRead ?? contextMarkAsRead;
  const markAllAsRead = onMarkAllAsRead ?? contextMarkAllAsRead;

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const formatTime = (notification) => {
    if (notification.time) {
      return notification.time;
    }

    const createdAt = notification.createdAt ?? notification.created_at;

    if (!createdAt) {
      return "";
    }

    const elapsed = Math.max(0, Date.now() - new Date(createdAt).getTime());

    const minutes = Math.floor(elapsed / 60000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);

    if (days < 7) return `${days}d ago`;

    return new Date(createdAt).toLocaleDateString();
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      await markAsRead(notification.id);
    }

    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllAsRead = async (event) => {
    event.stopPropagation();
    await markAllAsRead();
  };

  return (
    <div
      className={`absolute -right-12 top-full z-50 mt-3 w-70 overflow-hidden rounded-2xl border shadow-xl transition-colors duration-300 sm:right-0 sm:w-80 md:w-96 ${
        isDark
          ? "border-slate-700 bg-slate-800 text-slate-100"
          : "border-slate-200 bg-white text-slate-800"
      }`}
    >
      <div
        className={`flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-5 sm:py-4 ${
          isDark ? "border-slate-700" : "border-slate-200"
        }`}
      >
        <div>
          <h2
            className={`text-lg font-semibold ${
              isDark ? "text-white" : "text-slate-800"
            }`}
          >
            Notifications
          </h2>

          <p
            className={`mt-0.5 text-xs ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
              : "You're all caught up"}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllAsRead}
            className="flex shrink-0 items-center gap-1 text-xs font-medium text-blue-500 transition hover:text-blue-400 hover:underline sm:text-sm"
          >
            <CheckCheck size={15} />
            Mark all read
          </button>
        )}
      </div>

      <div className="max-h-[min(60vh,420px)] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-10 text-center">
            <div
              className={`mb-3 flex h-14 w-14 items-center justify-center rounded-full ${
                isDark ? "bg-slate-700" : "bg-slate-100"
              }`}
            >
              <Bell size={25} className="text-slate-400" />
            </div>

            <p
              className={`text-sm font-medium ${
                isDark ? "text-slate-200" : "text-slate-700"
              }`}
            >
              No notifications yet
            </p>

            <p
              className={`mt-1 text-xs ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              We'll let you know when something happens.
            </p>
          </div>
        ) : (
          notifications.map((item) => {
            const Icon = ICONS[item.category] || Bell;

            const iconStyle = ICON_STYLES[item.category] || {
              light: "bg-slate-100 text-slate-600",
              dark: "bg-slate-700 text-slate-300",
            };

            return (
              <button
                type="button"
                key={item.id}
                onClick={() => handleNotificationClick(item)}
                className={`flex w-full items-start gap-3 border-b px-4 py-3 text-left transition-colors sm:gap-4 sm:px-5 sm:py-4 ${
                  isDark
                    ? `border-slate-700 hover:bg-slate-700 ${
                        !item.read ? "bg-blue-500/5" : ""
                      }`
                    : `border-slate-100 hover:bg-slate-50 ${
                        !item.read ? "bg-blue-50/50" : ""
                      }`
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-11 sm:w-11 ${
                    isDark ? iconStyle.dark : iconStyle.light
                  }`}
                >
                  <Icon size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className={`text-sm font-medium ${
                        isDark ? "text-slate-100" : "text-slate-800"
                      }`}
                    >
                      {item.title}
                    </h3>

                    {!item.read && (
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-500"
                        aria-label="Unread"
                      />
                    )}
                  </div>

                  <p
                    className={`mt-1 text-sm leading-5 ${
                      isDark ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {item.message}
                  </p>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span
                      className={`text-xs ${
                        isDark ? "text-slate-400" : "text-slate-400"
                      }`}
                    >
                      {formatTime(item)}
                    </span>

                    {!item.read && (
                      <span className="flex items-center gap-1 text-xs text-blue-500">
                        <Check size={12} />
                        New
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {notifications.length > 0 && (
        <div
          className={`flex items-center justify-between gap-2 border-t px-4 py-3 sm:px-5 ${
            isDark ? "border-slate-700" : "border-slate-200"
          }`}
        >
          <span
            className={`text-xs ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {notifications.length} notification
            {notifications.length === 1 ? "" : "s"}
          </span>

          <button
            type="button"
            onClick={clearNotifications}
            className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
              isDark
                ? "text-slate-300 hover:bg-red-500/10 hover:text-red-400"
                : "text-slate-500 hover:bg-red-50 hover:text-red-600"
            }`}
          >
            <Trash2 size={14} />
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
