import { useEffect, useState, useRef } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  Pencil,
  X,
  Save,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  KeyRound,
  Shield,
} from "lucide-react";

import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function AdminProfile() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Theme styling
  const titleClass = isDark ? "text-white" : "text-slate-800";

  const descriptionClass = isDark ? "text-slate-400" : "text-slate-500";

  const secondaryTextClass = isDark ? "text-slate-300" : "text-slate-600";

  const labelClass = isDark ? "text-slate-200" : "text-slate-700";

  const mutedClass = isDark ? "text-slate-400" : "text-slate-400";

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200/80";

  const sectionBorderClass = isDark ? "border-slate-700" : "border-slate-100";

  const iconContainerClass = isDark
    ? "bg-blue-500/10 text-blue-400"
    : "bg-blue-50 text-blue-600";

  const inputClass = isDark
    ? "w-full rounded-xl border border-slate-600 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
    : "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

  const iconClass = isDark ? "text-slate-500" : "text-slate-400";

  const secondaryButtonClass = isDark
    ? "border-slate-600 text-slate-300 hover:bg-slate-700"
    : "border-slate-200 text-slate-600 hover:bg-slate-50";

  const visibilityButtonClass = isDark
    ? "text-slate-400 hover:text-slate-200 hover:bg-slate-700"
    : "text-slate-400 hover:text-slate-600 hover:bg-slate-100";

  const statusContainerClass = isDark
    ? "border-slate-700 bg-slate-900"
    : "border-slate-100 bg-slate-50";

  const roleTextClass = isDark ? "text-slate-200" : "text-slate-700";

  const activeBadgeClass = isDark
    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
    : "border-emerald-100 bg-emerald-50 text-emerald-700";

  const adminBadgeClass = isDark
    ? "border-blue-500/20 bg-blue-500/10 text-blue-300"
    : "border-blue-100 bg-blue-50 text-blue-700";

  const notificationSuccessClass = isDark
    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
    : "border-emerald-200 bg-emerald-50 text-emerald-700";

  const notificationErrorClass = isDark
    ? "border-red-500/30 bg-red-500/10 text-red-300"
    : "border-red-200 bg-red-50 text-red-700";

  const notificationSuccessIconClass = isDark
    ? "text-emerald-400"
    : "text-emerald-600";

  const notificationErrorIconClass = isDark ? "text-red-400" : "text-red-600";

  const dismissButtonClass = isDark
    ? "text-slate-400 hover:bg-slate-700 hover:text-slate-200"
    : "text-slate-400 hover:bg-black/5 hover:text-slate-600";

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Separate notifications for Profile and Password sections
  const [profileMessage, setProfileMessage] = useState({
    type: "",
    text: "",
  });

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  const profileTimeoutRef = useRef(null);
  const passwordTimeoutRef = useRef(null);

  // Profile notification: automatically disappears after 3 seconds
  const showProfileNotification = (type, text) => {
    if (profileTimeoutRef.current) {
      clearTimeout(profileTimeoutRef.current);
    }

    setProfileMessage({ type, text });

    profileTimeoutRef.current = setTimeout(() => {
      setProfileMessage({ type: "", text: "" });
    }, 3000);
  };

  const clearProfileNotification = () => {
    if (profileTimeoutRef.current) {
      clearTimeout(profileTimeoutRef.current);
    }

    setProfileMessage({ type: "", text: "" });
  };

  // Password notification: automatically disappears after 3 seconds
  const showPasswordNotification = (type, text) => {
    if (passwordTimeoutRef.current) {
      clearTimeout(passwordTimeoutRef.current);
    }

    setPasswordMessage({ type, text });

    passwordTimeoutRef.current = setTimeout(() => {
      setPasswordMessage({ type: "", text: "" });
    }, 3000);
  };

  const clearPasswordNotification = () => {
    if (passwordTimeoutRef.current) {
      clearTimeout(passwordTimeoutRef.current);
    }

    setPasswordMessage({ type: "", text: "" });
  };

  // Clear notification timers when the component unmounts
  useEffect(() => {
    return () => {
      if (profileTimeoutRef.current) {
        clearTimeout(profileTimeoutRef.current);
      }

      if (passwordTimeoutRef.current) {
        clearTimeout(passwordTimeoutRef.current);
      }
    };
  }, []);

  const token = localStorage.getItem("token");

  // ----------------------------------
  // Fetch Admin Profile
  // ----------------------------------
  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/admin/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch profile");
      }

      setAdmin(data.admin);

      setProfileForm({
        name: data.admin.name || "",
        email: data.admin.email || "",
      });
    } catch (error) {
      console.error("Profile fetch error:", error);

      showProfileNotification(
        "error",
        error.message || "Failed to load profile.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // ----------------------------------
  // Handle Profile Form Changes
  // ----------------------------------
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ----------------------------------
  // Update Profile
  // ----------------------------------
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      showProfileNotification("error", "Name and email are required.");
      return;
    }

    try {
      setSavingProfile(true);

      const response = await fetch("http://localhost:5000/api/admin/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profileForm.name.trim(),
          email: profileForm.email.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      setAdmin(data.admin);

      setProfileForm({
        name: data.admin.name || "",
        email: data.admin.email || "",
      });

      setIsEditing(false);

      showProfileNotification(
        "success",
        data.message || "Profile updated successfully.",
      );
    } catch (error) {
      console.error("Profile update error:", error);

      showProfileNotification(
        "error",
        error.message || "Failed to update profile.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // ----------------------------------
  // Cancel Editing
  // ----------------------------------
  const handleCancelEdit = () => {
    setProfileForm({
      name: admin?.name || "",
      email: admin?.email || "",
    });

    setIsEditing(false);
    clearProfileNotification();
  };

  // ----------------------------------
  // Handle Password Form Changes
  // ----------------------------------
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ----------------------------------
  // Toggle Password Visibility
  // ----------------------------------
  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // ----------------------------------
  // Change Password
  // ----------------------------------
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      showPasswordNotification("error", "Please fill in all password fields.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      showPasswordNotification(
        "error",
        "Your new password must contain at least 8 characters.",
      );
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showPasswordNotification(
        "error",
        "New password and confirm password do not match.",
      );
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      showPasswordNotification(
        "error",
        "Your new password must differ from your current password.",
      );
      return;
    }

    try {
      setChangingPassword(true);

      const response = await fetch(
        "http://localhost:5000/api/admin/profile/password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword: passwordForm.currentPassword,
            newPassword: passwordForm.newPassword,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to change password");
      }

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPasswords({
        current: false,
        new: false,
        confirm: false,
      });

      showPasswordNotification(
        "success",
        data.message || "Password changed successfully.",
      );
    } catch (error) {
      console.error("Password change error:", error);

      showPasswordNotification(
        "error",
        error.message || "Failed to change password.",
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // ----------------------------------
  // Format Account Creation Date
  // ----------------------------------
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ----------------------------------
  // Get Initials
  // ----------------------------------
  const getInitials = (name) => {
    if (!name) return "AD";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  // ----------------------------------
  // Loading State
  // ----------------------------------
  if (loading) {
    return (
      <div className="space-y-6">
        <BackButton to="/admin" />

        <div
          className={`flex min-h-90 flex-col items-center justify-center gap-3 rounded-2xl border shadow-sm ${cardClass}`}
        >
          <LoaderCircle size={32} className="animate-spin text-blue-500" />

          <p className={`text-sm font-medium ${descriptionClass}`}>
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  // ----------------------------------
  // Main UI
  // ----------------------------------
  return (
    <div className="space-y-6">
      <BackButton to="/admin" />

      {/* Page Heading */}
      <div className="flex flex-col gap-1">
        <h1 className={`text-2xl font-bold ${titleClass}`}>Admin Profile</h1>

        <p className={`text-sm ${descriptionClass}`}>
          Manage your administrator profile details and account security.
        </p>
      </div>

      {!admin ? (
        /* Profile Loading Error */
        <div
          className={`rounded-2xl border p-8 text-center shadow-sm ${cardClass}`}
        >
          <AlertCircle size={36} className="mx-auto text-red-500" />

          <h2 className={`mt-3 font-semibold ${titleClass}`}>
            Unable to load profile
          </h2>

          <p className={`mt-1 text-sm ${descriptionClass}`}>
            Please check your connection and try loading your profile again.
          </p>

          <button
            type="button"
            onClick={fetchProfile}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Profile Overview Card */}
          <div
            className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${cardClass}`}
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                {/* Admin Avatar */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white shadow-sm">
                  {getInitials(admin.name)}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className={`truncate text-xl font-bold ${titleClass}`}>
                      {admin.name}
                    </h2>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${adminBadgeClass}`}
                    >
                      <ShieldCheck size={13} />
                      Administrator
                    </span>
                  </div>

                  <p className={`mt-1 truncate text-sm ${secondaryTextClass}`}>
                    {admin.email}
                  </p>

                  <div
                    className={`mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs ${mutedClass}`}
                  >
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} className={iconClass} />
                      Joined {formatDate(admin.created_at)}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Shield size={14} className={iconClass} />
                      Admin ID: #{admin.id}
                    </span>
                  </div>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                    clearProfileNotification();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <Pencil size={15} />
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            {/* ---------------------------------- */}
            {/* Personal Information */}
            {/* ---------------------------------- */}
            <div
              className={`overflow-hidden rounded-2xl border shadow-sm ${cardClass}`}
            >
              {/* Section Header */}
              <div
                className={`flex items-center justify-between border-b px-5 py-4 sm:px-6 ${sectionBorderClass}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconContainerClass}`}
                  >
                    <UserRound size={18} />
                  </div>

                  <div>
                    <h2 className={`text-base font-bold ${titleClass}`}>
                      Personal Information
                    </h2>

                    <p className={`text-xs ${secondaryTextClass}`}>
                      Update your account details
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                {/* Profile Notification */}
                {profileMessage.text && (
                  <div
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition animate-in fade-in slide-in-from-top-1 duration-200 ${
                      profileMessage.type === "success"
                        ? notificationSuccessClass
                        : notificationErrorClass
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {profileMessage.type === "success" ? (
                        <CheckCircle2
                          size={16}
                          className={`shrink-0 ${notificationSuccessIconClass}`}
                        />
                      ) : (
                        <AlertCircle
                          size={16}
                          className={`shrink-0 ${notificationErrorIconClass}`}
                        />
                      )}

                      <span>{profileMessage.text}</span>
                    </div>

                    <button
                      type="button"
                      onClick={clearProfileNotification}
                      className={`rounded-lg p-1 transition ${dismissButtonClass}`}
                      aria-label="Dismiss message"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="name"
                      className={`mb-1.5 block text-xs font-semibold ${labelClass}`}
                    >
                      Full Name
                    </label>

                    <div className="relative">
                      <UserRound
                        size={16}
                        className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                      />

                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={profileForm.name}
                        onChange={handleProfileChange}
                        disabled={!isEditing || savingProfile}
                        required
                        maxLength={100}
                        autoComplete="name"
                        className={`${inputClass} pl-10`}
                        placeholder="Enter full name"
                      />
                    </div>
                  </div>

                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor="email"
                      className={`mb-1.5 block text-xs font-semibold ${labelClass}`}
                    >
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={16}
                        className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                      />

                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={profileForm.email}
                        onChange={handleProfileChange}
                        disabled={!isEditing || savingProfile}
                        required
                        maxLength={254}
                        autoComplete="email"
                        className={`${inputClass} pl-10`}
                        placeholder="Enter email address"
                      />
                    </div>
                  </div>

                  {/* Role and Status */}
                  <div>
                    <label
                      className={`mb-1.5 block text-xs font-semibold ${labelClass}`}
                    >
                      Portal Role & Status
                    </label>

                    <div
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${statusContainerClass}`}
                    >
                      <div
                        className={`flex items-center gap-2 text-sm font-medium capitalize ${roleTextClass}`}
                      >
                        <ShieldCheck size={16} className="text-blue-500" />

                        {admin.role || "Admin"}
                      </div>

                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${activeBadgeClass}`}
                      >
                        Active
                      </span>
                    </div>
                  </div>

                  {/* Profile Actions */}
                  {isEditing && (
                    <div
                      className={`flex items-center justify-end gap-3 border-t pt-4 ${sectionBorderClass}`}
                    >
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={savingProfile}
                        className={`rounded-xl border px-4 py-2 text-xs font-semibold transition disabled:opacity-50 ${secondaryButtonClass}`}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
                      >
                        {savingProfile ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}

                        {savingProfile ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* ---------------------------------- */}
            {/* Change Password */}
            {/* ---------------------------------- */}
            <div
              className={`overflow-hidden rounded-2xl border shadow-sm ${cardClass}`}
            >
              {/* Section Header */}
              <div
                className={`flex items-center justify-between border-b px-5 py-4 sm:px-6 ${sectionBorderClass}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconContainerClass}`}
                  >
                    <LockKeyhole size={18} />
                  </div>

                  <div>
                    <h2 className={`text-base font-bold ${titleClass}`}>
                      Change Password
                    </h2>

                    <p className={`text-xs ${secondaryTextClass}`}>
                      Update your login credentials
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                {/* Password Notification */}
                {passwordMessage.text && (
                  <div
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition animate-in fade-in slide-in-from-top-1 duration-200 ${
                      passwordMessage.type === "success"
                        ? notificationSuccessClass
                        : notificationErrorClass
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {passwordMessage.type === "success" ? (
                        <CheckCircle2
                          size={16}
                          className={`shrink-0 ${notificationSuccessIconClass}`}
                        />
                      ) : (
                        <AlertCircle
                          size={16}
                          className={`shrink-0 ${notificationErrorIconClass}`}
                        />
                      )}

                      <span>{passwordMessage.text}</span>
                    </div>

                    <button
                      type="button"
                      onClick={clearPasswordNotification}
                      className={`rounded-lg p-1 transition ${dismissButtonClass}`}
                      aria-label="Dismiss message"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  {/* Current Password */}
                  <div>
                    <label
                      htmlFor="currentPassword"
                      className={`mb-1.5 block text-xs font-semibold ${labelClass}`}
                    >
                      Current Password
                    </label>

                    <div className="relative">
                      <input
                        id="currentPassword"
                        name="currentPassword"
                        type={showPasswords.current ? "text" : "password"}
                        value={passwordForm.currentPassword}
                        onChange={handlePasswordChange}
                        disabled={changingPassword}
                        autoComplete="current-password"
                        className={`${inputClass} pr-10`}
                        placeholder="Enter current password"
                        required
                      />

                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility("current")}
                        aria-label={
                          showPasswords.current
                            ? "Hide current password"
                            : "Show current password"
                        }
                        className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 transition ${visibilityButtonClass}`}
                      >
                        {showPasswords.current ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label
                      htmlFor="newPassword"
                      className={`mb-1.5 block text-xs font-semibold ${labelClass}`}
                    >
                      New Password
                    </label>

                    <div className="relative">
                      <input
                        id="newPassword"
                        name="newPassword"
                        type={showPasswords.new ? "text" : "password"}
                        value={passwordForm.newPassword}
                        onChange={handlePasswordChange}
                        disabled={changingPassword}
                        autoComplete="new-password"
                        minLength={8}
                        className={`${inputClass} pr-10`}
                        placeholder="Enter new password (min. 8 chars)"
                        required
                      />

                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility("new")}
                        aria-label={
                          showPasswords.new
                            ? "Hide new password"
                            : "Show new password"
                        }
                        className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 transition ${visibilityButtonClass}`}
                      >
                        {showPasswords.new ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className={`mb-1.5 block text-xs font-semibold ${labelClass}`}
                    >
                      Confirm New Password
                    </label>

                    <div className="relative">
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showPasswords.confirm ? "text" : "password"}
                        value={passwordForm.confirmPassword}
                        onChange={handlePasswordChange}
                        disabled={changingPassword}
                        autoComplete="new-password"
                        className={`${inputClass} pr-10`}
                        placeholder="Confirm new password"
                        required
                      />

                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility("confirm")}
                        aria-label={
                          showPasswords.confirm
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 transition ${visibilityButtonClass}`}
                      >
                        {showPasswords.confirm ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Password Submit */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={changingPassword}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {changingPassword ? (
                        <LoaderCircle size={15} className="animate-spin" />
                      ) : (
                        <KeyRound size={15} />
                      )}

                      {changingPassword
                        ? "Updating Password..."
                        : "Update Password"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
