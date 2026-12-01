import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Shield,
  Building,
  CheckCircle,
  Pencil,
  X,
  AlertCircle,
  LoaderCircle,
  Lock,
  Eye,
  EyeOff,
  Calendar,
  Hash,
  BookOpen,
  BadgeCheck,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const API_BASE = "http://localhost:5000";

export default function FacultyProfile() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Edit profile state
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/api/faculty/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.faculty) {
          setProfile(data.faculty);
          setNameInput(data.faculty.name || "");
          setEmailInput(data.faculty.email || "");
        }
      } catch (err) {
        console.error("Fetch profile error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const startEditing = () => {
    setNameInput(profile?.name || "");
    setEmailInput(profile?.email || "");
    setFormError("");
    setSuccessMsg("");
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setFormError("");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    if (!nameInput.trim() || !emailInput.trim()) {
      setFormError("Name and email are required.");
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/faculty/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: nameInput.trim(),
          email: emailInput.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.message || "Failed to update profile.");
        return;
      }

      if (data.faculty) {
        setProfile(data.faculty);
      }
      setIsEditing(false);
      setSuccessMsg(data.message || "Profile updated successfully.");
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (err) {
      console.error("Update faculty profile error:", err);
      setFormError("Network error while updating profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All password fields are required.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    try {
      setChangingPassword(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/faculty/profile/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.message || "Failed to change password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess(data.message || "Password changed successfully.");
      setTimeout(() => setPasswordSuccess(""), 4000);
    } catch (err) {
      console.error("Change faculty password error:", err);
      setPasswordError("Network error while changing password.");
    } finally {
      setChangingPassword(false);
    }
  };

  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";
  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";
  const inputCls = isDark
    ? "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-sky-500"
    : "bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-slate-600";
  const infoBoxCls = isDark
    ? "bg-slate-900/50 border-slate-700"
    : "bg-slate-50 border-slate-100";
  const labelCls = isDark ? "text-slate-300" : "text-slate-600";

  const facultyCode = profile?.id
    ? `FAC-${String(profile.id).padStart(4, "0")}`
    : "FAC-0001";
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  return (
    <div
      className={`max-w-4xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${textHead}`}>Faculty Profile</h1>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Manage your contact details, review academic credentials, and update
            your password.
          </p>
        </div>

        {!loading && !isEditing && (
          <button
            type="button"
            onClick={startEditing}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition cursor-pointer self-start sm:self-auto"
          >
            <Pencil size={15} />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl text-xs sm:text-sm font-medium bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
          <CheckCircle size={17} />
          <span>{successMsg}</span>
        </div>
      )}

      {loading ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <LoaderCircle
            size={28}
            className="mx-auto mb-2 animate-spin text-sky-500"
          />
          <p className={`text-sm ${textSub}`}>Loading profile...</p>
        </div>
      ) : (
        <>
          {/* Profile Card */}
          <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
            {/* Header Banner */}
            <div
              className={`p-6 sm:p-8 text-white relative overflow-hidden ${
                isDark
                  ? "bg-linear-to-r from-slate-900 via-slate-800 to-sky-950 border-b border-slate-700"
                  : "bg-linear-to-r from-slate-800 to-sky-800"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div
                  className={`w-20 h-20 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-md shrink-0 ${
                    isDark
                      ? "bg-slate-800 text-sky-400 border border-slate-700"
                      : "bg-white text-slate-800"
                  }`}
                >
                  {profile?.name?.charAt(0).toUpperCase() || "F"}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-bold">
                      {profile?.name || "Faculty Member"}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/15 border border-white/20">
                      FACULTY
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/25 border border-sky-400/30 text-sky-100">
                      {facultyCode}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 mt-1">
                    School of Computer Science • UPES × QuantiFyd
                  </p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-5">
              {isEditing ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-base font-bold ${textHead}`}>
                      Edit Personal Information
                    </h3>
                    <button
                      type="button"
                      onClick={cancelEditing}
                      className={`p-1.5 rounded-lg ${
                        isDark
                          ? "text-slate-400 hover:bg-slate-700"
                          : "text-slate-500 hover:bg-slate-100"
                      } cursor-pointer`}
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {formError && (
                    <div className="flex items-center gap-2 p-3 rounded-xl text-xs font-medium bg-rose-500/15 text-rose-500 border border-rose-500/30">
                      <AlertCircle size={15} />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        className={`block text-xs font-semibold mb-1.5 ${labelCls}`}
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <User
                          size={16}
                          className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
                        />
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          required
                          className={`w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border outline-none ${inputCls}`}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        className={`block text-xs font-semibold mb-1.5 ${labelCls}`}
                      >
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail
                          size={16}
                          className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
                        />
                        <input
                          type="email"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          required
                          className={`w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border outline-none ${inputCls}`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                        isDark
                          ? "bg-slate-700 text-slate-200 hover:bg-slate-600"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2 rounded-xl text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white disabled:opacity-60 cursor-pointer"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className={`p-4 rounded-xl border ${infoBoxCls}`}>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <User size={15} />
                      <span>Full Name</span>
                    </div>
                    <p className={`text-sm font-semibold mt-1 ${textHead}`}>
                      {profile?.name || "—"}
                    </p>
                  </div>

                  <div className={`p-4 rounded-xl border ${infoBoxCls}`}>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <Mail size={15} />
                      <span>Email Address</span>
                    </div>
                    <p className={`text-sm font-semibold mt-1 ${textHead}`}>
                      {profile?.email || "—"}
                    </p>
                  </div>

                  <div className={`p-4 rounded-xl border ${infoBoxCls}`}>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <Hash size={15} />
                      <span>Faculty ID</span>
                    </div>
                    <p className={`text-sm font-semibold mt-1 ${textHead}`}>
                      {facultyCode}
                    </p>
                  </div>

                  <div className={`p-4 rounded-xl border ${infoBoxCls}`}>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <Shield size={15} />
                      <span>System Role</span>
                    </div>
                    <p className="text-sm font-semibold mt-1 capitalize text-sky-600 dark:text-sky-400">
                      {profile?.role || "Faculty"}
                    </p>
                  </div>

                  <div className={`p-4 rounded-xl border ${infoBoxCls}`}>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <BookOpen size={15} />
                      <span>Department</span>
                    </div>
                    <p className={`text-sm font-semibold mt-1 ${textHead}`}>
                      School of Computer Science & Engineering
                    </p>
                  </div>

                  <div className={`p-4 rounded-xl border ${infoBoxCls}`}>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <Building size={15} />
                      <span>Institution</span>
                    </div>
                    <p className={`text-sm font-semibold mt-1 ${textHead}`}>
                      University of Petroleum and Energy Studies (UPES)
                    </p>
                  </div>

                  <div className={`p-4 rounded-xl border ${infoBoxCls}`}>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <Calendar size={15} />
                      <span>Member Since</span>
                    </div>
                    <p className={`text-sm font-semibold mt-1 ${textHead}`}>
                      {memberSince}
                    </p>
                  </div>

                  <div className={`p-4 rounded-xl border ${infoBoxCls}`}>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <BadgeCheck size={15} />
                      <span>Account Status</span>
                    </div>
                    <p className="text-sm font-semibold mt-1 text-sky-600 dark:text-sky-400">
                      Active & Verified
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Change Password Section */}
          <div className={`rounded-2xl border p-6 sm:p-8 space-y-5 ${cardBg}`}>
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  isDark
                    ? "bg-sky-950/60 text-sky-400 border border-sky-800/40"
                    : "bg-sky-50 text-sky-600 border border-sky-200"
                }`}
              >
                <Lock size={19} />
              </div>
              <div>
                <h3 className={`text-base font-bold ${textHead}`}>
                  Change Password
                </h3>
                <p className={`text-xs ${textSub}`}>
                  Use at least 8 characters to keep your faculty account secure.
                </p>
              </div>
            </div>

            {passwordError && (
              <div className="flex items-center gap-2 p-3 rounded-xl text-xs font-medium bg-rose-500/15 text-rose-500 border border-rose-500/30">
                <AlertCircle size={15} />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-xl text-xs font-medium bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
                <CheckCircle size={15} />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label
                    className={`block text-xs font-semibold mb-1.5 ${labelCls}`}
                  >
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrent ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      required
                      className={`w-full pl-3.5 pr-10 py-2.5 text-sm rounded-xl border outline-none ${inputCls}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent((p) => !p)}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 ${textSub} cursor-pointer`}
                    >
                      {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    className={`block text-xs font-semibold mb-1.5 ${labelCls}`}
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      required
                      className={`w-full pl-3.5 pr-10 py-2.5 text-sm rounded-xl border outline-none ${inputCls}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((p) => !p)}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 ${textSub} cursor-pointer`}
                    >
                      {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    className={`block text-xs font-semibold mb-1.5 ${labelCls}`}
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      required
                      className={`w-full pl-3.5 pr-10 py-2.5 text-sm rounded-xl border outline-none ${inputCls}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((p) => !p)}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 ${textSub} cursor-pointer`}
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white disabled:opacity-60 transition cursor-pointer"
                >
                  {changingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
