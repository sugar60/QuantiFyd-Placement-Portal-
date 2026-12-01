import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  BookOpen,
  ClipboardList,
  CalendarDays,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";

const NotificationContext = createContext(null);

const DEFAULT_PREFERENCES = {
  studentActivity: true,
  courseUpdates: true,
  assessmentUpdates: true,
  eventUpdates: false,
  placementUpdates: true,
};

const NOTIFICATION_ICONS = {
  studentActivity: UserRound,
  courseUpdates: BookOpen,
  assessmentUpdates: ClipboardList,
  eventUpdates: CalendarDays,
  placementUpdates: BriefcaseBusiness,
};

const API_URL = "http://localhost:5000/api/notifications";
const PREFERENCES_API_URL =
  "http://localhost:5000/api/notification-preferences";

const POLLING_INTERVAL = 10000;

const getStoredValue = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Error reading localStorage key "${key}":`, error);
    return fallback;
  }
};

const getUserStorageKey = (userId, type) =>
  `quantifyd_${type}_${encodeURIComponent(String(userId))}`;

const getInitialUserId = () => {
  const user = getStoredValue("user", null);
  const authUser = getStoredValue("authUser", null);
  const storedUser = user || authUser;

  return String(
    storedUser?.id ?? storedUser?._id ?? storedUser?.userId ?? "guest",
  );
};

const getInitialNotifications = () => {
  const userId = getInitialUserId();

  return getStoredValue(getUserStorageKey(userId, "notifications"), []);
};

const getInitialPreferences = () => {
  const userId = getInitialUserId();

  const savedPreferences = getStoredValue(
    getUserStorageKey(userId, "notification_preferences"),
    {},
  );

  return {
    ...DEFAULT_PREFERENCES,
    ...savedPreferences,
  };
};

export function NotificationProvider({ children }) {
  const [userId, setUserId] = useState(getInitialUserId);
  const [notifications, setNotifications] = useState(getInitialNotifications);
  const [preferences, setPreferences] = useState(getInitialPreferences);
  const [loading, setLoading] = useState(false);
  const clearingRef = useRef(false);

  const userIdRef = useRef(userId);
  const requestControllerRef = useRef(null);

  const getToken = useCallback(() => {
    return localStorage.getItem("token");
  }, []);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  const savePreferences = useCallback(
    async (nextPreferences) => {
      const token = getToken();

      try {
        localStorage.setItem(
          getUserStorageKey(userIdRef.current, "notification_preferences"),
          JSON.stringify(nextPreferences),
        );
      } catch (error) {
        console.error("Error saving notification preferences locally:", error);
      }

      if (!token) {
        return false;
      }

      try {
        const response = await fetch(PREFERENCES_API_URL, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(nextPreferences),
        });

        if (!response.ok) {
          throw new Error(
            `Failed to save notification preferences (${response.status})`,
          );
        }

        return true;
      } catch (error) {
        console.error("Error saving notification preferences:", error);
        return false;
      }
    },
    [getToken],
  );

  const fetchNotifications = useCallback(
    async ({ silent = false } = {}) => {
      const token = getToken();

      if (!token || userIdRef.current === "guest") {
        setNotifications([]);
        return;
      }
      if (clearingRef.current) {
        return;
      }

      if (!silent) {
        setLoading(true);
      }

      try {
        requestControllerRef.current?.abort();

        const controller = new AbortController();
        requestControllerRef.current = controller;

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch notifications (${response.status})`);
        }

        const data = await response.json();

        if (Array.isArray(data.notifications)) {
          setNotifications(
            data.notifications.map((notification) => ({
              ...notification,
              read: notification.read ?? Boolean(notification.is_read),
              createdAt: notification.createdAt ?? notification.created_at,
            })),
          );
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Error fetching notifications:", error);
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [getToken],
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        getUserStorageKey(userId, "notification_preferences"),
        JSON.stringify(preferences),
      );
    } catch (error) {
      console.error("Error saving notification preferences locally:", error);
    }
  }, [preferences, userId]);

  useEffect(() => {
    if (userId === "guest" || !getToken()) {
      setNotifications([]);
      return;
    }

    fetchNotifications();

    const intervalId = setInterval(() => {
      fetchNotifications({ silent: true });
    }, POLLING_INTERVAL);

    return () => {
      clearInterval(intervalId);
      requestControllerRef.current?.abort();
    };
  }, [userId, getToken, fetchNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications],
  );

  const addNotification = useCallback(
    ({ title, message, category, link = null }) => {
      if (
        Object.prototype.hasOwnProperty.call(preferences, category) &&
        !preferences[category]
      ) {
        return;
      }

      const notification = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        title,
        message,
        category,
        link,
        read: false,
        createdAt: new Date().toISOString(),
      };

      setNotifications((previous) => [notification, ...previous]);
    },
    [preferences],
  );

  const markAsRead = useCallback(
    async (id) => {
      const notification = notifications.find(
        (item) => String(item.id) === String(id),
      );

      if (!notification || notification.read) {
        return;
      }

      const token = getToken();

      if (!token) {
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/${encodeURIComponent(id)}/read`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Failed to mark notification as read");
        }

        setNotifications((previous) =>
          previous.map((item) =>
            String(item.id) === String(id) ? { ...item, read: true } : item,
          ),
        );
      } catch (error) {
        console.error("Error marking notification as read:", error);
      }
    },
    [notifications, getToken],
  );

  const markAllAsRead = useCallback(async () => {
    const token = getToken();

    if (!token) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/read-all`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to mark all notifications as read");
      }

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          read: true,
        })),
      );
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  }, [getToken]);

  const clearNotifications = useCallback(async () => {
    const token = getToken();

    if (!token) {
      return false;
    }

    clearingRef.current = true;
    requestControllerRef.current?.abort();

    try {
      const response = await fetch(`${API_URL}/clear-all`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to clear notifications");
      }

      setNotifications([]);

      return true;
    } catch (error) {
      console.error("Error clearing notifications:", error);
      return false;
    } finally {
      clearingRef.current = false;
    }
  }, [getToken]);

  const updatePreference = useCallback(
    (key, enabled) => {
      if (!Object.prototype.hasOwnProperty.call(DEFAULT_PREFERENCES, key)) {
        return;
      }

      const nextPreferences = {
        ...preferences,
        [key]: enabled,
      };

      setPreferences(nextPreferences);
      savePreferences(nextPreferences);
    },
    [preferences, savePreferences],
  );

  const resetPreferences = useCallback(() => {
    const defaults = { ...DEFAULT_PREFERENCES };

    setPreferences(defaults);
    savePreferences(defaults);
  }, [savePreferences]);

  const switchUser = useCallback((nextUserId) => {
    const nextId = String(nextUserId ?? "guest");

    if (nextId === userIdRef.current) {
      return;
    }

    requestControllerRef.current?.abort();

    userIdRef.current = nextId;

    setUserId(nextId);
    setNotifications([]);
    setLoading(false);

    const savedPreferences = getStoredValue(
      getUserStorageKey(nextId, "notification_preferences"),
      {},
    );

    setPreferences({
      ...DEFAULT_PREFERENCES,
      ...savedPreferences,
    });
  }, []);

  const contextValue = useMemo(
    () => ({
      userId,
      notifications,
      unreadCount,
      preferences,
      loading,
      notificationIcons: NOTIFICATION_ICONS,
      addNotification,
      fetchNotifications,
      markAsRead,
      markAllAsRead,
      clearNotifications,
      updatePreference,
      resetPreferences,
      switchUser,
    }),
    [
      userId,
      notifications,
      unreadCount,
      preferences,
      loading,
      addNotification,
      fetchNotifications,
      markAsRead,
      markAllAsRead,
      clearNotifications,
      updatePreference,
      resetPreferences,
      switchUser,
    ],
  );

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider",
    );
  }

  return context;
}
