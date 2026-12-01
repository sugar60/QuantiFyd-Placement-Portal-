import { useState } from "react";
import PasswordInput from "../components/PasswordInput";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail,
  KeyRound,
  LoaderCircle,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import logi from "../assets/logi.png";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginMethod, setLoginMethod] = useState("password");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [screen, setScreen] = useState("login");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetVerified, setResetVerified] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const demoUsers = {
    student: { username: "loki@student.com", password: "loki123" },
    faculty: { username: "faculty@student.com", password: "faculty123" },
    admin: { username: "admin@student.com", password: "admin123" },
    placement: { username: "placement@student.com", password: "placement123" },
  };

  const redirectUser = (user) => {
    if (user.role === "student") navigate("/student");
    else if (user.role === "admin") navigate("/admin");
    else if (user.role === "faculty") navigate("/faculty");
    else if (user.role === "placement") navigate("/placement");
  };

  const handleRoleSelect = (selectedRole) => {
    setUsername(demoUsers[selectedRole].username);
    setPassword(demoUsers[selectedRole].password);
    setLoginMethod("password");
    setOtpSent(false);
    setOtp("");
    setScreen("login");
    setMessage({ type: "", text: "" });
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setMessage({
        type: "error",
        text: "Please enter your email and password.",
      });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Invalid email or password.");
      localStorage.setItem("token", data.token);
      redirectUser(data.user);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setMessage({
        type: "error",
        text: "Please enter your registered email address.",
      });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await fetch(
        "http://localhost:5000/api/student/send-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: username.trim() }),
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to send OTP.");
      setOtpSent(true);
      setOtp("");
      setMessage({
        type: "success",
        text: data.message || "OTP sent to your registered email.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to send OTP.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim() || otp.length !== 6) {
      setMessage({ type: "error", text: "Please enter the 6-digit OTP." });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await fetch(
        "http://localhost:5000/api/student/verify-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: username.trim(), otp }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Invalid or expired OTP.");
      localStorage.setItem("token", data.token);
      redirectUser(data.user);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "OTP verification failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const switchLoginMethod = (method) => {
    setLoginMethod(method);
    setOtpSent(false);
    setOtp("");
    setMessage({ type: "", text: "" });
  };

  const openForgotPassword = () => {
    setResetEmail(username);
    setResetOtp("");
    setResetOtpSent(false);
    setResetVerified(false);
    setResetToken("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage({ type: "", text: "" });
    setScreen("forgot");
  };

  const backToLogin = () => {
    setScreen("login");
    setMessage({ type: "", text: "" });
    setLoginMethod("password");
    setResetOtp("");
    setResetOtpSent(false);
    setResetVerified(false);
    setResetToken("");
  };

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      setMessage({
        type: "error",
        text: "Please enter your registered email address.",
      });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await fetch(
        "http://localhost:5000/api/forgot-password/send-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: resetEmail.trim() }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Unable to send reset OTP.");
      setResetOtpSent(true);
      setResetOtp("");
      setMessage({
        type: "success",
        text: data.message || "OTP sent. Please check your email.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to send reset OTP.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyResetOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(resetOtp)) {
      setMessage({ type: "error", text: "Please enter the 6-digit OTP." });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await fetch(
        "http://localhost:5000/api/forgot-password/verify-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: resetEmail.trim(), otp: resetOtp }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "OTP verification failed.");
      if (!data.resetToken)
        throw new Error("Reset token was not returned by the server.");
      setResetToken(data.resetToken);
      setResetVerified(true);
      setMessage({
        type: "success",
        text: "Email verified. Create your new password.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "OTP verification failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setMessage({
        type: "error",
        text: "Password must be at least 8 characters long.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await fetch(
        "http://localhost:5000/api/forgot-password/reset",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resetToken, newPassword }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Unable to reset password.");

      setMessage({
        type: "success",
        text:
          data.message || "Password reset successfully. You can now log in.",
      });
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setResetToken("");
      setResetVerified(false);
      setResetOtpSent(false);
      setResetOtp("");
      window.setTimeout(() => {
        setScreen("login");
        setLoginMethod("password");
        setUsername(resetEmail.trim());
        setMessage({
          type: "success",
          text: "Password changed successfully. Please log in with your new password.",
        });
      }, 1800);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to reset password.",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full mt-2 px-4 py-3 rounded-xl border border-gray-300 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition";

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-white via-slate-100 to-blue-100 py-6">
      <div className="w-[90%] max-w-6xl min-h-150 bg-white rounded-4xl shadow-xl overflow-hidden flex">
        {/* Left Side */}
        <motion.div
          className="w-full md:w-1/2 px-6 sm:px-8 md:px-14 py-8 md:py-12 flex flex-col justify-center bg-white"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {screen === "forgot" ? (
              <motion.div
                key="forgot-screen"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.35 }}
              >
                <button
                  type="button"
                  onClick={backToLogin}
                  className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 mb-6"
                >
                  <ArrowLeft size={17} /> Back to Login
                </button>

                <h1 className="md:text-4xl text-3xl font-bold text-slate-800">
                  Reset Password
                </h1>
                <p className="text-gray-500 mt-3">
                  {resetVerified
                    ? "Create a new password for your account."
                    : "Enter your registered email to receive a verification code."}
                </p>

                {message.text && (
                  <div
                    className={`mt-5 p-3 rounded-xl text-sm border ${
                      message.type === "success"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-rose-50 border-rose-200 text-rose-600"
                    }`}
                    role="alert"
                  >
                    {message.text}
                  </div>
                )}

                <div className="relative overflow-hidden mt-2">
                  <AnimatePresence mode="wait" initial={false}>
                    {!resetVerified ? (
                      <motion.form
                        key="reset-otp-form"
                        onSubmit={
                          resetOtpSent
                            ? handleVerifyResetOtp
                            : handleSendResetOtp
                        }
                        initial={{ opacity: 0, x: 35 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -35 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="mt-5">
                          <label className="text-sm font-medium">
                            Email Address
                          </label>
                          <input
                            value={resetEmail}
                            onChange={(e) => {
                              setResetEmail(e.target.value);
                              setResetOtpSent(false);
                              setResetOtp("");
                              setMessage({ type: "", text: "" });
                            }}
                            type="email"
                            placeholder="Enter your registered email"
                            autoComplete="email"
                            required
                            className={inputClass}
                          />
                        </div>

                        {resetOtpSent && (
                          <motion.div
                            initial={{ opacity: 0, height: 0, y: -10 }}
                            animate={{ opacity: 1, height: "auto", y: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-5">
                              <label className="text-sm font-medium">
                                Enter Verification Code
                              </label>
                              <input
                                value={resetOtp}
                                onChange={(e) =>
                                  setResetOtp(
                                    e.target.value
                                      .replace(/\D/g, "")
                                      .slice(0, 6),
                                  )
                                }
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                placeholder="Enter 6-digit OTP"
                                maxLength={6}
                                required
                                className={`${inputClass} tracking-[0.5em] text-center text-xl font-semibold`}
                              />
                              <div className="flex justify-between items-center mt-3 gap-2">
                                <p className="text-xs text-slate-500">
                                  OTP sent to your email.
                                </p>
                                <button
                                  type="button"
                                  disabled={loading}
                                  onClick={handleSendResetOtp}
                                  className="text-xs text-blue-600 font-semibold hover:underline disabled:opacity-50"
                                >
                                  Resend OTP
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        <button
                          type="submit"
                          disabled={
                            loading || (resetOtpSent && resetOtp.length !== 6)
                          }
                          className="w-full bg-linear-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-500 hover:via-blue-600 hover:to-indigo-600 text-white rounded-xl py-3.5 mt-8 font-semibold shadow-md hover:shadow-lg hover:shadow-blue-500/25 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none"
                        >
                          {loading ? (
                            <span className="flex items-center justify-center gap-2">
                              <LoaderCircle
                                size={18}
                                className="animate-spin"
                              />
                              {resetOtpSent ? "Verifying..." : "Sending OTP..."}
                            </span>
                          ) : resetOtpSent ? (
                            "Verify OTP"
                          ) : (
                            "Send OTP"
                          )}
                        </button>
                      </motion.form>
                    ) : (
                      <motion.form
                        key="new-password-form"
                        onSubmit={handleResetPassword}
                        initial={{ opacity: 0, x: 35 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -35 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="flex items-center gap-2 mt-5 mb-5 text-emerald-600 text-sm font-medium">
                          <CheckCircle2 size={18} /> Email verified
                        </div>
                        <label className="text-sm font-medium block">
                          New Password
                        </label>
                        <PasswordInput
                          password={newPassword}
                          setPassword={setNewPassword}
                        />
                        <label className="text-sm font-medium block mt-5">
                          Confirm New Password
                        </label>
                        <PasswordInput
                          password={confirmPassword}
                          setPassword={setConfirmPassword}
                        />
                        <p className="text-xs text-slate-500 mt-2">
                          Use at least 8 characters.
                        </p>
                        <button
                          type="submit"
                          disabled={loading || !newPassword || !confirmPassword}
                          className="w-full bg-linear-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-500 hover:via-blue-600 hover:to-indigo-600 text-white rounded-xl py-3.5 mt-8 font-semibold shadow-md hover:shadow-lg hover:shadow-blue-500/25 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none"
                        >
                          {loading ? (
                            <span className="flex items-center justify-center gap-2">
                              <LoaderCircle
                                size={18}
                                className="animate-spin"
                              />{" "}
                              Updating Password...
                            </span>
                          ) : (
                            "Reset Password"
                          )}
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="login-screen"
                initial={{ opacity: 0, x: -35 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 35 }}
                transition={{ duration: 0.3 }}
              >
                <h1 className="md:text-5xl text-3xl font-bold text-slate-800">
                  Welcome back
                </h1>
                <p className="text-gray-500 mt-3 text-lg">Login to continue.</p>

                {/* Login Method Tabs */}
                <div className="grid grid-cols-2 p-1.5 bg-slate-100 rounded-xl mt-7 relative">
                  <button
                    type="button"
                    onClick={() => switchLoginMethod("password")}
                    className={`relative z-10 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-colors duration-200 ${
                      loginMethod === "password"
                        ? "text-blue-600"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {loginMethod === "password" && (
                      <motion.div
                        layoutId="activeTabPill"
                        className="absolute inset-0 bg-white rounded-lg shadow-sm"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <KeyRound size={17} /> Password
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => switchLoginMethod("otp")}
                    className={`relative z-10 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-colors duration-200 ${
                      loginMethod === "otp"
                        ? "text-blue-600"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {loginMethod === "otp" && (
                      <motion.div
                        layoutId="activeTabPill"
                        className="absolute inset-0 bg-white rounded-lg shadow-sm"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <Mail size={17} /> Email OTP
                    </span>
                  </button>
                </div>

                {message.text && (
                  <div
                    className={`mt-5 p-3 rounded-xl text-sm border ${
                      message.type === "success"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-rose-50 border-rose-200 text-rose-600"
                    }`}
                    role="alert"
                  >
                    {message.text}
                  </div>
                )}

                <div className="relative overflow-hidden mt-2">
                  <AnimatePresence mode="wait" initial={false}>
                    {loginMethod === "password" ? (
                      <motion.form
                        key="password-form"
                        onSubmit={handlePasswordLogin}
                        initial={{ opacity: 0, x: -60 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -60 }}
                        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                      >
                        <div className="mt-5">
                          <label className="text-sm font-medium">
                            Email Address
                          </label>
                          <input
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            type="email"
                            placeholder="Enter your email"
                            autoComplete="username"
                            required
                            className={inputClass}
                          />
                        </div>

                        <label className="text-sm font-medium block mt-5">
                          Password
                        </label>
                        <PasswordInput
                          password={password}
                          setPassword={setPassword}
                        />

                        <div className="flex justify-end mt-2">
                          <button
                            type="button"
                            className="text-sm text-blue-600 hover:underline"
                            onClick={openForgotPassword}
                          >
                            Forgot Password?
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full bg-linear-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-500 hover:via-blue-600 hover:to-indigo-600 text-white rounded-xl md:py-3.5 py-3 mt-8 font-semibold shadow-md hover:shadow-lg hover:shadow-blue-500/25 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none"
                        >
                          {loading ? (
                            <span className="flex items-center justify-center gap-2">
                              <LoaderCircle
                                size={18}
                                className="animate-spin"
                              />{" "}
                              Logging in...
                            </span>
                          ) : (
                            "Login"
                          )}
                        </button>
                      </motion.form>
                    ) : (
                      <motion.form
                        key="otp-form"
                        onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
                        initial={{ opacity: 0, x: 60 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 60 }}
                        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                      >
                        <div className="mt-5">
                          <label className="text-sm font-medium">
                            Registered Email Address
                          </label>
                          <input
                            value={username}
                            onChange={(e) => {
                              setUsername(e.target.value);
                              setOtpSent(false);
                              setOtp("");
                              setMessage({ type: "", text: "" });
                            }}
                            type="email"
                            placeholder="Enter your registered email"
                            autoComplete="email"
                            required
                            className={inputClass}
                          />
                        </div>

                        {otpSent && (
                          <motion.div
                            initial={{ opacity: 0, height: 0, y: -10 }}
                            animate={{ opacity: 1, height: "auto", y: 0 }}
                            transition={{ duration: 0.35 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-5">
                              <label className="text-sm font-medium">
                                Enter Verification Code
                              </label>
                              <input
                                value={otp}
                                onChange={(e) =>
                                  setOtp(
                                    e.target.value
                                      .replace(/\D/g, "")
                                      .slice(0, 6),
                                  )
                                }
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                placeholder="Enter 6-digit OTP"
                                maxLength={6}
                                required
                                className={`${inputClass} tracking-[0.5em] text-center text-xl font-semibold`}
                              />
                              <div className="flex justify-between items-center mt-3">
                                <p className="text-xs text-slate-500">
                                  OTP sent to your registered email.
                                </p>
                                <button
                                  type="button"
                                  disabled={loading}
                                  onClick={handleSendOtp}
                                  className="text-xs text-blue-600 font-semibold hover:underline disabled:opacity-50"
                                >
                                  Resend OTP
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        <button
                          type="submit"
                          disabled={loading || (otpSent && otp.length !== 6)}
                          className="w-full bg-linear-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-500 hover:via-blue-600 hover:to-indigo-600 text-white rounded-xl py-3.5 mt-8 font-semibold shadow-md hover:shadow-lg hover:shadow-blue-500/25 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none"
                        >
                          {loading ? (
                            <span className="flex items-center justify-center gap-2">
                              <LoaderCircle
                                size={18}
                                className="animate-spin"
                              />
                              {otpSent ? "Verifying..." : "Sending OTP..."}
                            </span>
                          ) : otpSent ? (
                            "Login"
                          ) : (
                            "Send OTP"
                          )}
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-8 text-center">
                  <p className="text-xs text-gray-500">Demo Accounts</p>
                  <div className="flex flex-wrap justify-center gap-3 mt-3 text-sm">
                    {["student", "faculty", "admin", "placement"].map(
                      (role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => handleRoleSelect(role)}
                          className="capitalize hover:text-blue-600 transition"
                        >
                          {role}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-1 text-xs text-slate-400">
                  <p>
                    © 2026{" "}
                    <span className="font-semibold text-blue-600">
                      QuantiFyd
                    </span>
                  </p>
                  <p>
                    UPES × QuantiFyd <span className="mx-1">•</span> Placement
                    Readiness Portal
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right Side */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="hidden md:flex md:w-1/2 rounded-r-4xl bg-linear-to-br from-blue-500 via-blue-600 to-indigo-700 items-center justify-center text-white p-12 flex-col"
        >
          <motion.img
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            src={logi}
            alt="Login Illustration"
            className="w-64 lg:w-80"
          />
          <h2 className="text-3xl md:text-4xl font-bold mt-8">
            UPES x QuantiFyd
          </h2>
          <p className="text-xl font-medium mt-2">Placement Readiness Portal</p>
          <p className="text-center text-blue-100 mt-6 leading-5 max-w-md">
            Track your academic achievements, upload certifications, monitor
            your PRISM score, and stay placement ready.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default Login;
