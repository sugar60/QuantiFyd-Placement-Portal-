import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Shield,
  Pencil,
  Save,
  X,
  Eye,
  EyeOff,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Hash,
} from "lucide-react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function Profile() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must contain at least 8 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    try {
      setPasswordLoading(true);
      setPasswordMessage({ type: "", text: "" });

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/profile/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        },
      );

      const data = await response.json();

      if (response.ok) {
        setPasswordMessage({
          type: "success",
          text: data.message || "Password updated successfully.",
        });

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPasswordMessage({
          type: "error",
          text: data.message || "Failed to change password.",
        });
      }
    } catch (error) {
      console.error("Password change error:", error);

      setPasswordMessage({
        type: "error",
        text: "Unable to connect to the server.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // GET PROFILE
  useEffect(() => {
    const getProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:5000/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok) {
          setUser(data.user);
          setName(data.user.name);
          setEmail(data.user.email);
        }
      } catch (error) {
        console.error("Profile error:", error);
      } finally {
        setLoading(false);
      }
    };

    getProfile();
  }, []);

  // PUT PROFILE
  const handleSave = async () => {
    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data.user);
        setName(data.user.name);
        setEmail(data.user.email);
        setEditing(false);
      } else {
        console.error(data.message);
      }
    } catch (error) {
      console.error("Update profile error:", error);
    } finally {
      setSaving(false);
    }
  };

  // Reusable theme-aware styling classes
  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const innerCardClass = isDark
    ? "bg-slate-700/50 border-slate-700"
    : "bg-slate-50 border-slate-100";

  const inputClass = isDark
    ? "bg-slate-900 border-slate-700 text-slate-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
    : "bg-slate-50 border-slate-200 text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        <BackButton to="/student" />
        <div
          className={`flex h-64 items-center justify-center rounded-3xl border shadow-xs ${cardClass}`}
        >
          <div className="flex items-center gap-3 text-sm font-medium text-slate-400">
            <LoaderCircle size={22} className="animate-spin text-blue-600" />
            Loading profile information...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        <BackButton to="/student" />
        <div
          className={`flex flex-col items-center justify-center py-16 rounded-3xl border shadow-xs text-center p-6 ${cardClass}`}
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mb-3">
            <AlertCircle size={24} />
          </div>
          <h3 className={`text-base font-bold ${headingClass}`}>
            Unable to load profile
          </h3>
          <p className={`text-xs mt-1 max-w-sm ${subtextClass}`}>
            We were unable to load your account information. Please check your
            connection or try logging in again.
          </p>
        </div>
      </div>
    );
  }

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
        {/* Decorative ambient shapes */}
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
            {/* User Details & Avatar */}
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-md shrink-0 transition-colors duration-300 ${
                  isDark
                    ? "bg-slate-800 text-blue-400 border border-slate-700"
                    : "bg-white text-blue-600"
                }`}
              >
                <span className="text-2xl sm:text-3xl font-extrabold">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              </div>

              <div>
                <p
                  className={`text-xs sm:text-sm font-medium mb-1 transition-colors duration-300 ${
                    isDark ? "text-blue-300" : "text-blue-100"
                  }`}
                >
                  Welcome back
                </p>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {user.name}
                </h1>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md capitalize transition-colors duration-300 ${
                      isDark
                        ? "bg-blue-500/20 text-blue-300 border border-blue-400/30"
                        : "bg-white/15 text-white border border-white/20"
                    }`}
                  >
                    {user.role} Account
                  </span>
                </div>
              </div>
            </div>

            {/* Edit / Action Buttons */}
            <div className="self-start md:self-auto">
              {!editing ? (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-sm active:scale-95 ${
                    isDark
                      ? "bg-blue-600 hover:bg-blue-500 text-white border border-blue-500"
                      : "bg-white text-blue-600 hover:bg-blue-50"
                  }`}
                >
                  <Pencil size={16} />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setName(user.name);
                      setEmail(user.email);
                      setEditing(false);
                    }}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition active:scale-95 ${
                      isDark
                        ? "bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700"
                        : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                    }`}
                  >
                    <X size={16} />
                    <span>Cancel</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-blue-600 text-xs sm:text-sm font-semibold hover:bg-blue-50 transition shadow-sm disabled:opacity-50 active:scale-95"
                  >
                    {saving ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    <span>{saving ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================= PERSONAL INFORMATION ================= */}
      <div className={`rounded-3xl border p-6 sm:p-7 ${cardClass}`}>
        <div
          className={`flex items-center justify-between pb-5 border-b ${
            isDark ? "border-slate-700" : "border-slate-100"
          }`}
        >
          <div>
            <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
              Personal Information
            </h2>
            <p className={`text-xs mt-0.5 ${subtextClass}`}>
              Manage the primary details associated with your student account.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 pt-6">
          {/* Full Name */}
          <div
            className={`rounded-2xl border p-5 transition-all hover:border-blue-300/50 ${innerCardClass}`}
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                  isDark
                    ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
                    : "bg-blue-50 text-blue-600 border-blue-100"
                }`}
              >
                <User size={19} />
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Full Name
                </p>
                <p className={`text-sm font-bold ${headingClass}`}>
                  Student Name
                </p>
              </div>
            </div>

            {editing ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition ${inputClass}`}
                placeholder="Enter full name"
              />
            ) : (
              <p className={`text-sm font-medium ${headingClass}`}>
                {user.name}
              </p>
            )}
          </div>

          {/* Email Address */}
          <div
            className={`rounded-2xl border p-5 transition-all hover:border-indigo-300/50 ${innerCardClass}`}
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                  isDark
                    ? "bg-indigo-500/15 text-indigo-400 border-indigo-500/20"
                    : "bg-indigo-50 text-indigo-600 border-indigo-100"
                }`}
              >
                <Mail size={19} />
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Email Address
                </p>
                <p className={`text-sm font-bold ${headingClass}`}>
                  Primary Email
                </p>
              </div>
            </div>

            {editing ? (
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition ${inputClass}`}
                placeholder="Enter email address"
              />
            ) : (
              <p className={`text-sm font-medium break-all ${headingClass}`}>
                {user.email}
              </p>
            )}
          </div>

          {/* Role */}
          <div
            className={`rounded-2xl border p-5 transition-all hover:border-violet-300/50 ${innerCardClass}`}
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                  isDark
                    ? "bg-violet-500/15 text-violet-400 border-violet-500/20"
                    : "bg-violet-50 text-violet-600 border-violet-100"
                }`}
              >
                <Shield size={19} />
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Account Role
                </p>
                <p className={`text-sm font-bold ${headingClass}`}>
                  Access Level
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize border ${
                  isDark
                    ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                    : "bg-violet-50 text-violet-700 border-violet-200"
                }`}
              >
                {user.role}
              </span>

              <p className="text-[11px] text-slate-400">
                Managed by administrator
              </p>
            </div>
          </div>

          {/* User Identifier */}
          <div
            className={`rounded-2xl border p-5 transition-all hover:border-slate-400/50 ${innerCardClass}`}
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                  isDark
                    ? "bg-slate-700 text-slate-300 border-slate-600"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                <Hash size={19} />
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  User ID
                </p>
                <p className={`text-sm font-bold ${headingClass}`}>
                  Database Reference
                </p>
              </div>
            </div>

            <p
              className={`font-mono text-xs px-3.5 py-2 rounded-xl border ${
                isDark
                  ? "bg-slate-900 border-slate-700 text-slate-300"
                  : "bg-slate-100 border-slate-200 text-slate-700"
              }`}
            >
              #{user.id}
            </p>
          </div>
        </div>
      </div>

      {/* ================= ACCOUNT SECURITY & PASSWORD ================= */}
      <div className={`rounded-3xl border p-6 sm:p-7 ${cardClass}`}>
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b ${
            isDark ? "border-slate-700" : "border-slate-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                isDark
                  ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
                  : "bg-blue-50 text-blue-600 border-blue-100"
              }`}
            >
              <Shield size={20} />
            </div>

            <div>
              <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
                Account Security
              </h2>
              <p className={`text-xs mt-0.5 ${subtextClass}`}>
                Manage and update your password credentials.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowPasswordForm(!showPasswordForm);
              setPasswordMessage({ type: "", text: "" });
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all active:scale-95 ${
              showPasswordForm
                ? isDark
                  ? "bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                : isDark
                  ? "bg-blue-600 hover:bg-blue-500 text-white border-blue-500"
                  : "bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
            }`}
          >
            {showPasswordForm ? "Cancel" : "Change Password"}
          </button>
        </div>

        {/* Password Info Row */}
        <div className="pt-5">
          <div
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border ${innerCardClass}`}
          >
            <div>
              <p className={`text-sm font-bold ${headingClass}`}>
                Password Encryption
              </p>
              <p className={`text-xs mt-0.5 ${subtextClass}`}>
                Your password is securely encrypted with bcrypt.
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold self-start sm:self-auto border ${
                isDark
                  ? "bg-emerald-950/60 text-emerald-300 border-emerald-800"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Secured
            </span>
          </div>

          {/* Collapsible Password Form */}
          {showPasswordForm && (
            <div
              className={`mt-5 pt-5 border-t space-y-4 ${
                isDark ? "border-slate-700" : "border-slate-200"
              }`}
            >
              {[
                {
                  label: "Current Password",
                  value: currentPassword,
                  setter: setCurrentPassword,
                  visible: showCurrent,
                  toggle: () => setShowCurrent(!showCurrent),
                },
                {
                  label: "New Password",
                  value: newPassword,
                  setter: setNewPassword,
                  visible: showNew,
                  toggle: () => setShowNew(!showNew),
                },
                {
                  label: "Confirm New Password",
                  value: confirmPassword,
                  setter: setConfirmPassword,
                  visible: showConfirm,
                  toggle: () => setShowConfirm(!showConfirm),
                },
              ].map((field) => (
                <div key={field.label}>
                  <label
                    className={`block text-xs font-semibold mb-1.5 ${headingClass}`}
                  >
                    {field.label}
                  </label>

                  <div className="relative">
                    <input
                      type={field.visible ? "text" : "password"}
                      value={field.value}
                      onChange={(e) => field.setter(e.target.value)}
                      className={`w-full px-4 py-2.5 pr-12 rounded-xl border text-sm outline-none transition ${inputClass}`}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />

                    <button
                      type="button"
                      onClick={field.toggle}
                      aria-label={`Toggle ${field.label} visibility`}
                      className={`absolute right-3.5 top-1/2 -translate-y-1/2 transition ${
                        isDark
                          ? "text-slate-400 hover:text-blue-400"
                          : "text-slate-400 hover:text-blue-600"
                      }`}
                    >
                      {field.visible ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              ))}

              {/* Status Message */}
              {passwordMessage.text && (
                <div
                  role="alert"
                  className={`flex items-start gap-2.5 text-xs font-medium p-3.5 rounded-xl border ${
                    passwordMessage.type === "success"
                      ? isDark
                        ? "bg-emerald-950/50 border-emerald-800 text-emerald-300"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : isDark
                        ? "bg-rose-950/50 border-rose-800 text-rose-300"
                        : "bg-rose-50 border-rose-200 text-rose-800"
                  }`}
                >
                  {passwordMessage.type === "success" ? (
                    <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  )}
                  <span>{passwordMessage.text}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleChangePassword}
                disabled={passwordLoading}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm active:scale-95"
              >
                {passwordLoading ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <LockKeyhole size={15} />
                )}
                <span>
                  {passwordLoading ? "Updating..." : "Update Password"}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
