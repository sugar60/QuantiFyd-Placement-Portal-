import { motion } from "motion/react";
import { useState, useRef, useEffect } from "react";
import { useNotifications } from "../context/NotificationContext";

import {
  Bell,
  ChevronDown,
  LogOut,
  Settings,
  User,
  Menu,
  Sun,
  Moon,
  Sparkles,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import NotificationDropdown from "./dashboard/NotificationDropdown";

export default function Navbar({ toggleSidebar, toggleCollapse, isCollapsed }) {
  const { notifications, unreadCount, markAsRead, markAllAsRead, switchUser } =
    useNotifications();

  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  // Get the logged-in user's profile.
  useEffect(() => {
    let cancelled = false;

    const getProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        switchUser("guest");

        if (!cancelled) {
          setUser(null);
          navigate("/", { replace: true });
        }

        return;
      }

      try {
        const response = await fetch("http://localhost:5000/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (cancelled) return;

        if (response.ok && data.user) {
          const profile = data.user;

          const loggedInUserId = profile.id ?? profile._id ?? profile.userId;

          if (loggedInUserId == null) {
            console.error(
              "User ID is missing from the profile response.",
              profile,
            );
            return;
          }

          setUser(profile);

          // Load notifications and preferences for this user.
          switchUser(loggedInUserId);
        } else {
          localStorage.removeItem("token");
          switchUser("guest");
          setUser(null);
          navigate("/", { replace: true });
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Profile error:", error);
        }
      }
    };

    getProfile();

    return () => {
      cancelled = true;
    };
  }, [navigate, switchUser]);

  // Logout.
  const handleLogout = () => {
    setOpen(false);
    setShowNotifications(false);

    // Clear active session.
    localStorage.removeItem("token");

    // Stop displaying the previous user's notifications.
    switchUser("guest");
    setUser(null);

    navigate("/", { replace: true });
  };

  // Close dropdowns when clicking outside.
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const pageTitles = {
    // Student
    "/student": "Dashboard",
    "/student/prdm": "PRDM Score",
    "/student/activities": "My Activities",
    "/student/upload": "Upload Documents",
    "/student/courses": "Courses",
    "/student/events": "Events",
    "/student/profile": "Profile",
    "/student/settings": "Settings",
    "/student/assessment": "Assessment",

    // Admin
    "/admin": "Dashboard",
    "/admin/students": "Students",
    "/admin/courses": "Courses",
    "/admin/assessments": "Assessments",
    "/admin/documents": "Documents",
    "/admin/events": "Events",
    "/admin/faculty": "Faculty",
    "/admin/reports": "Reports",
    "/admin/profile": "Profile",
    "/admin/settings": "Settings",

    // Faculty
    "/faculty": "Dashboard",
    "/faculty/students": "Students",
    "/faculty/courses": "Courses",
    "/faculty/assessments": "Assessments",
    "/faculty/documents": "Verification",
    "/faculty/events": "Events",
    "/faculty/profile": "Profile",
    "/faculty/settings": "Settings",

    // Placement
    "/placement": "Dashboard",
    "/placement/drives": "Placement Drives",
    "/placement/students": "Candidate Shortlist",
    "/placement/companies": "Corporate Partners",
    "/placement/credentials": "Credentials",
    "/placement/events": "Events & Talks",
    "/placement/profile": "Profile",
    "/placement/settings": "Settings",
  };

  const profilePath =
    user?.role === "admin"
      ? "/admin/profile"
      : user?.role === "faculty"
        ? "/faculty/profile"
        : user?.role === "placement"
          ? "/placement/profile"
          : "/student/profile";

  const settingsPath =
    user?.role === "admin"
      ? "/admin/settings"
      : user?.role === "faculty"
        ? "/faculty/settings"
        : user?.role === "placement"
          ? "/placement/settings"
          : "/student/settings";

  const currentTitle =
    // Student dynamic pages
    location.pathname.startsWith("/student/courses/") &&
    location.pathname.endsWith("/learn")
      ? "Course Lessons"
      : location.pathname.startsWith("/student/assessment/") &&
          location.pathname.endsWith("/take")
        ? "Take Assessment"
        : location.pathname.startsWith("/student/assessment/") &&
            location.pathname.endsWith("/result")
          ? "Assessment Result"
          : // Admin dynamic pages
            location.pathname.startsWith("/admin/reports/student/")
            ? "Student Report"
            : location.pathname === "/admin/courses/create"
              ? "Create Course"
              : location.pathname.startsWith("/admin/courses/") &&
                  location.pathname.endsWith("/edit")
                ? "Edit Course"
                : location.pathname.startsWith("/admin/courses/") &&
                    location.pathname !== "/admin/courses/create"
                  ? "Manage Course"
                  : pageTitles[location.pathname] || "Dashboard";

  // Role visual configuration
  const roleConfig = {
    student: {
      label: "STUDENT",
      color: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/70 dark:text-blue-400 dark:border-blue-800",
      avatarBg: "bg-blue-600 text-white dark:bg-blue-600",
      accent: "text-blue-600 dark:text-blue-400",
    },
    faculty: {
      label: "FACULTY",
      color: "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-sky-300 dark:border-slate-700",
      avatarBg: "bg-slate-800 text-white dark:bg-slate-750 border border-slate-700",
      accent: "text-sky-600 dark:text-sky-400",
    },
    placement: {
      label: "PLACECOM",
      color: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-400 dark:border-indigo-800",
      avatarBg: "bg-indigo-600 text-white dark:bg-indigo-600",
      accent: "text-indigo-600 dark:text-indigo-400",
    },
    admin: {
      label: "ADMIN",
      color: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/70 dark:text-purple-400 dark:border-purple-800",
      avatarBg: "bg-purple-600 text-white dark:bg-purple-600",
      accent: "text-purple-600 dark:text-purple-400",
    },
  };

  const activeRole = roleConfig[user?.role] || roleConfig.student;

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  return (
    <header
      className={`sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 md:px-8 py-3 transition-all duration-300 backdrop-blur-md ${
        isDark
          ? "border-b border-slate-800 bg-slate-900/90 text-slate-100 shadow-sm"
          : "border-b border-slate-200/80 bg-white/90 text-slate-800 shadow-xs"
      }`}
    >
      {/* Left: Menu Toggle Button & Page Title */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        {/* Toggle Button for both mobile (drawer) and desktop (collapse) */}
        <button
          type="button"
          aria-label={
            isCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          onClick={() => {
            if (window.innerWidth >= 768) {
              if (toggleCollapse) toggleCollapse();
            } else {
              if (toggleSidebar) toggleSidebar();
            }
          }}
          className={`p-2 rounded-xl border transition-all cursor-pointer ${
            isDark
              ? "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-750 hover:text-white"
              : "bg-slate-50 border-slate-200 text-slate-750 hover:bg-slate-100 hover:text-slate-900"
          }`}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Menu size={20} />
        </button>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`hidden sm:inline-flex items-center text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md border uppercase ${activeRole.color}`}
            >
              {activeRole.label}
            </span>
            <span
              className={`hidden sm:inline text-xs font-medium ${
                isDark ? "text-slate-500" : "text-slate-400"
              }`}
            >
              /
            </span>
            <h1
              className={`truncate text-lg sm:text-xl font-bold tracking-tight transition-colors ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              {currentTitle}
            </h1>
          </div>
        </div>
      </div>

      {/* Right: Quick Controls, Notification Bell & User Profile Menu */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Theme Quick Toggle */}
        <button
          type="button"
          aria-label={`Switch to ${isDark ? "Light" : "Dark"} mode`}
          onClick={toggleTheme}
          className={`p-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
            isDark
              ? "bg-slate-800/80 border-slate-700 text-amber-400 hover:bg-slate-750 hover:text-amber-300"
              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            aria-label={`Notifications${
              unreadCount > 0 ? `, ${unreadCount} unread` : ""
            }`}
            aria-expanded={showNotifications}
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setOpen(false);
            }}
            className={`relative p-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
              showNotifications
                ? isDark
                  ? "bg-slate-800 border-slate-600 text-white"
                  : "bg-slate-100 border-slate-300 text-slate-900"
                : isDark
                  ? "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-750 hover:text-white"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Bell size={17} />

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white shadow-xs">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute right-0 mt-2 z-50"
            >
              <NotificationDropdown
                notifications={notifications}
                onMarkAsRead={markAsRead}
                onMarkAllAsRead={markAllAsRead}
              />
            </motion.div>
          )}
        </div>

        {/* User Profile Pill Menu */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => {
              setOpen((prev) => !prev);
              setShowNotifications(false);
            }}
            className={`flex items-center gap-2.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border transition-all duration-200 cursor-pointer ${
              open
                ? isDark
                  ? "bg-slate-800 border-slate-600"
                  : "bg-slate-100 border-slate-300"
                : isDark
                  ? "bg-slate-800/80 border-slate-700 hover:bg-slate-750 hover:border-slate-650"
                  : "bg-slate-50 border-slate-200/90 hover:bg-slate-100 hover:border-slate-300"
            }`}
          >
            {/* User Avatar with role styling */}
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs tracking-wider shadow-xs shrink-0 ${activeRole.avatarBg}`}
            >
              {initials}
            </div>

            {/* Name & Role preview */}
            <div className="hidden sm:block text-left max-w-36">
              <p
                className={`truncate text-xs font-semibold leading-tight ${
                  isDark ? "text-slate-100" : "text-slate-900"
                }`}
              >
                {user ? user.name : "Loading..."}
              </p>
              <p
                className={`text-[10px] capitalize leading-tight mt-0.5 font-medium ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {user ? user.role : ""}
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`text-slate-400 transition-transform duration-200 ${
                open ? "rotate-180 text-blue-500" : ""
              }`}
            />
          </button>

          {/* Profile Dropdown Menu */}
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={`absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border p-2 text-sm shadow-xl backdrop-blur-md ${
                isDark
                  ? "border-slate-700 bg-slate-800/95 text-slate-100 shadow-slate-950/60"
                  : "border-slate-200 bg-white/95 text-slate-700 shadow-slate-200/70"
              }`}
            >
              {/* Profile Card Header */}
              <div
                className={`p-3 rounded-xl border mb-1.5 ${
                  isDark
                    ? "bg-slate-750/70 border-slate-700"
                    : "bg-slate-50/90 border-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${activeRole.avatarBg}`}
                  >
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-xs font-bold ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {user?.name || "User"}
                    </p>
                    <p
                      className={`truncate text-[11px] ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {user?.email || ""}
                    </p>
                  </div>
                </div>
              </div>

              {/* My Profile */}
              <button
                type="button"
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isDark
                    ? "hover:bg-slate-700/80 text-slate-200 hover:text-white"
                    : "hover:bg-slate-100 text-slate-700 hover:text-slate-900"
                }`}
                onClick={() => {
                  setOpen(false);
                  navigate(profilePath);
                }}
              >
                <User size={16} className={activeRole.accent} />
                <span>My Profile</span>
              </button>

              {/* Settings */}
              <button
                type="button"
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isDark
                    ? "hover:bg-slate-700/80 text-slate-200 hover:text-white"
                    : "hover:bg-slate-100 text-slate-700 hover:text-slate-900"
                }`}
                onClick={() => {
                  setOpen(false);
                  navigate(settingsPath);
                }}
              >
                <Settings size={16} className="text-slate-400" />
                <span>Account Settings</span>
              </button>

              <hr
                className={`my-1.5 ${
                  isDark ? "border-slate-700" : "border-slate-150"
                }`}
              />

              {/* Sign Out */}
              <button
                type="button"
                onClick={handleLogout}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isDark
                    ? "text-rose-400 hover:bg-rose-500/15"
                    : "text-rose-600 hover:bg-rose-50"
                }`}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </header>
  );
}
