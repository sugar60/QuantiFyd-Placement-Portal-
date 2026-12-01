import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Users,
  Building2,
  FileCheck2,
  Award,
  ArrowRight,
  TrendingUp,
  Target,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function PlacementHome() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalStudents: 0,
    placementReadyStudents: 0,
    totalDrives: 0,
    driveApplications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Placement Officer");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");

        // Stats
        const resStats = await fetch(
          "http://localhost:5000/api/placement/stats",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const dataStats = await resStats.json();
        if (resStats.ok && dataStats.stats) {
          setStats(dataStats.stats);
        }

        // Profile
        const resProfile = await fetch("http://localhost:5000/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const dataProfile = await resProfile.json();
        if (resProfile.ok && dataProfile.user?.name) {
          setUserName(dataProfile.user.name);
        }
      } catch (err) {
        console.error("Placement home error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";
  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";

  const readinessPercent =
    stats.totalStudents > 0
      ? Math.round((stats.placementReadyStudents / stats.totalStudents) * 100)
      : 0;

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* 1. Hero Banner */}
      <div
        className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 transition-all duration-300 shadow-md ${
          isDark
            ? "bg-linear-to-br from-slate-900 via-slate-800 to-indigo-950 border border-slate-700/80"
            : "bg-linear-to-br from-indigo-600 via-indigo-600 to-blue-700"
        }`}
      >
        <div
          className={`absolute -top-20 -right-20 w-64 h-64 rounded-full ${
            isDark ? "bg-indigo-500/10 blur-2xl" : "bg-white/10"
          }`}
        />
        <div
          className={`absolute -bottom-24 -left-16 w-56 h-56 rounded-full ${
            isDark ? "bg-blue-500/10 blur-2xl" : "bg-white/10"
          }`}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 text-white">
          <div className="flex items-center gap-4 sm:gap-5">
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center shadow-md shrink-0 ${
                isDark
                  ? "bg-slate-800 border border-slate-700 text-indigo-400"
                  : "bg-white text-indigo-700"
              }`}
            >
              <Briefcase size={36} className="sm:w-10 sm:h-10" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 border border-white/25">
                  PLACEMENT COMMITTEE
                </span>
                <span className="text-xs text-indigo-200/90 hidden sm:inline">
                  • PlaceCOM Portal
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold mt-1.5">
                Welcome, {userName}!
              </h1>

              <p className="text-xs sm:text-sm text-indigo-100/90 mt-1 max-w-xl">
                Track recruitment drives, monitor cohort PRDM scores, shortlist
                candidates, and connect with corporate hiring partners.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/placement/students")}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-white text-indigo-800 hover:bg-indigo-50 transition-all shadow-sm shrink-0 cursor-pointer"
          >
            <Users size={17} />
            <span>Shortlist Candidates</span>
          </button>
        </div>
      </div>

      {/* 2. Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Total Cohort */}
        <div
          onClick={() => navigate("/placement/students")}
          className={`rounded-2xl border p-5 transition-all hover:shadow-md cursor-pointer ${cardBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${textSub}`}>
              Total Students
            </span>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark
                  ? "bg-blue-950/60 text-blue-400 border border-blue-800/40"
                  : "bg-blue-50 text-blue-600 border border-blue-100"
              }`}
            >
              <Users size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-2xl sm:text-3xl font-extrabold ${textHead}`}>
              {loading ? "..." : stats.totalStudents}
            </p>
            <p className={`text-xs mt-1 ${textSub}`}>
              Batch size for recruitment
            </p>
          </div>
        </div>

        {/* PRDM Placement Ready */}
        <div
          onClick={() => navigate("/placement/students")}
          className={`rounded-2xl border p-5 transition-all hover:shadow-md cursor-pointer ${cardBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${textSub}`}>
              Placement Ready
            </span>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark
                  ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/40"
                  : "bg-emerald-50 text-emerald-600 border border-emerald-100"
              }`}
            >
              <Award size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-2xl sm:text-3xl font-extrabold ${textHead}`}>
              {loading ? "..." : stats.placementReadyStudents}
            </p>
            <p className={`text-xs mt-1 text-emerald-600 font-medium`}>
              {readinessPercent}% of cohort qualified
            </p>
          </div>
        </div>

        {/* Placement Drives */}
        <div
          onClick={() => navigate("/placement/drives")}
          className={`rounded-2xl border p-5 transition-all hover:shadow-md cursor-pointer ${cardBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${textSub}`}>
              Active Drives
            </span>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark
                  ? "bg-indigo-950/60 text-indigo-400 border border-indigo-800/40"
                  : "bg-indigo-50 text-indigo-600 border border-indigo-100"
              }`}
            >
              <Briefcase size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-2xl sm:text-3xl font-extrabold ${textHead}`}>
              {loading ? "..." : stats.totalDrives}
            </p>
            <p className={`text-xs mt-1 ${textSub}`}>Campus drives scheduled</p>
          </div>
        </div>

        {/* Drive Registrations */}
        <div
          onClick={() => navigate("/placement/drives")}
          className={`rounded-2xl border p-5 transition-all hover:shadow-md cursor-pointer ${cardBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${textSub}`}>
              Applications
            </span>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark
                  ? "bg-purple-950/60 text-purple-400 border border-purple-800/40"
                  : "bg-purple-50 text-purple-600 border border-purple-100"
              }`}
            >
              <Target size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-2xl sm:text-3xl font-extrabold ${textHead}`}>
              {loading ? "..." : stats.driveApplications}
            </p>
            <p className={`text-xs mt-1 ${textSub}`}>
              Drive slot registrations
            </p>
          </div>
        </div>
      </div>

      {/* 3. Middle Section: Quick Shortcuts & PRDM Readiness Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Operations */}
        <div className={`rounded-2xl border p-6 lg:col-span-1 ${cardBg}`}>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-indigo-500" />
            <h2 className={`text-base font-bold ${textHead}`}>
              PlaceCOM Tasks
            </h2>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => navigate("/placement/students")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-sm font-medium transition cursor-pointer ${
                isDark
                  ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                  : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-3">
                <Users size={17} className="text-blue-500" />
                Shortlist High-PRDM Students
              </span>
              <ArrowRight size={16} className={textSub} />
            </button>

            <button
              onClick={() => navigate("/placement/drives")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-sm font-medium transition cursor-pointer ${
                isDark
                  ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                  : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-3">
                <Briefcase size={17} className="text-indigo-500" />
                Manage Placement Drives
              </span>
              <ArrowRight size={16} className={textSub} />
            </button>

            <button
              onClick={() => navigate("/placement/companies")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-sm font-medium transition cursor-pointer ${
                isDark
                  ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                  : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-3">
                <Building2 size={17} className="text-emerald-500" />
                Corporate Recruiter Roster
              </span>
              <ArrowRight size={16} className={textSub} />
            </button>

            <button
              onClick={() => navigate("/placement/credentials")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-sm font-medium transition cursor-pointer ${
                isDark
                  ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                  : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-3">
                <FileCheck2 size={17} className="text-purple-500" />
                Review Verified Credentials
              </span>
              <ArrowRight size={16} className={textSub} />
            </button>
          </div>
        </div>

        {/* PRISM / PRDM Placement Shortlisting Matrix */}
        <div className={`rounded-2xl border p-6 lg:col-span-2 ${cardBg}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-indigo-500" />
              <h2 className={`text-base font-bold ${textHead}`}>
                Placement Readiness & Development Metric (PRDM)
              </h2>
            </div>
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                isDark
                  ? "bg-indigo-950/80 text-indigo-300 border border-indigo-800"
                  : "bg-indigo-50 text-indigo-700 border border-indigo-200"
              }`}
            >
              UPES Placement Engine
            </span>
          </div>

          <p className={`text-xs sm:text-sm leading-relaxed mb-4 ${textSub}`}>
            The Placement Committee utilizes the 17-module composite PRDM Score
            to rank students for recruitment shortlist eligibility. Recruiter
            criteria can filter across verified certifications, AMCAT aptitude,
            EDGE soft skill evaluations, and competition performance.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div
              className={`p-3.5 rounded-xl border ${
                isDark
                  ? "bg-slate-750 border-slate-700"
                  : "bg-slate-50 border-slate-100"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-500">
                <Target size={15} />
                <span>Eligibility Filters</span>
              </div>
              <p className={`text-xs mt-1.5 leading-relaxed ${textSub}`}>
                High Readiness candidates (PRDM &gt; 75) qualify directly for
                Tier 1 corporate interview slots.
              </p>
            </div>

            <div
              className={`p-3.5 rounded-xl border ${
                isDark
                  ? "bg-slate-750 border-slate-700"
                  : "bg-slate-50 border-slate-100"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-500">
                <GraduationCap size={15} />
                <span>Corporate Verification</span>
              </div>
              <p className={`text-xs mt-1.5 leading-relaxed ${textSub}`}>
                All student credentials and certificates in the candidate
                profiles have been verified by Faculty and DRO.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
