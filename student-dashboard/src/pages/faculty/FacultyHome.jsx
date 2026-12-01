import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  BookOpen,
  ClipboardList,
  FileCheck,
  Calendar,
  ArrowRight,
  TrendingUp,
  Award,
  Sparkles,
  Clock,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function FacultyHome() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    totalAssessments: 0,
    pendingVerifications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [facultyName, setFacultyName] = useState("Faculty");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");

        // Fetch stats
        const resStats = await fetch("http://localhost:5000/api/faculty/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const dataStats = await resStats.json();
        if (resStats.ok && dataStats.stats) {
          setStats(dataStats.stats);
        }

        // Fetch profile name
        const resProfile = await fetch("http://localhost:5000/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const dataProfile = await resProfile.json();
        if (resProfile.ok && dataProfile.user?.name) {
          setFacultyName(dataProfile.user.name);
        }
      } catch (err) {
        console.error("Faculty home load error:", err);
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

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* 1. Hero Welcome Banner */}
      <div
        className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 transition-all duration-300 shadow-md ${
          isDark
            ? "bg-linear-to-br from-slate-900 via-slate-800 to-slate-950 border border-slate-700/80"
            : "bg-linear-to-br from-slate-800 via-slate-850 to-slate-900"
        }`}
      >
        <div
          className={`absolute -top-20 -right-20 w-64 h-64 rounded-full ${
            isDark ? "bg-sky-500/10 blur-2xl" : "bg-white/5"
          }`}
        />
        <div
          className={`absolute -bottom-24 -left-16 w-56 h-56 rounded-full ${
            isDark ? "bg-blue-500/10 blur-2xl" : "bg-white/5"
          }`}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 text-white">
          <div className="flex items-center gap-4 sm:gap-5">
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center shadow-md shrink-0 ${
                isDark
                  ? "bg-slate-800 border border-slate-700 text-sky-400"
                  : "bg-slate-700/60 border border-slate-600 text-sky-300"
              }`}
            >
              <Award size={36} className="sm:w-10 sm:h-10" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 border border-white/20 text-slate-100">
                  FACULTY PORTAL
                </span>
                <span className="text-xs text-slate-300 hidden sm:inline">
                  • UPES × QuantiFyd
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold mt-1.5">
                Welcome, {facultyName}!
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                Monitor student PRDM readiness, verify credentials, coordinate
                assessments, and guide cohort development.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/faculty/documents")}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-white text-slate-900 hover:bg-slate-100 transition-all shadow-sm shrink-0 cursor-pointer"
          >
            <FileCheck size={17} />
            <span>Review Submissions</span>
          </button>
        </div>
      </div>

      {/* 2. Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Total Students */}
        <div
          onClick={() => navigate("/faculty/students")}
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
            <p className={`text-xs mt-1 ${textSub}`}>Enrolled cohort</p>
          </div>
        </div>

        {/* Courses Offered */}
        <div
          onClick={() => navigate("/faculty/courses")}
          className={`rounded-2xl border p-5 transition-all hover:shadow-md cursor-pointer ${cardBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${textSub}`}>
              Courses Catalog
            </span>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark
                  ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/40"
                  : "bg-emerald-50 text-emerald-600 border border-emerald-100"
              }`}
            >
              <BookOpen size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-2xl sm:text-3xl font-extrabold ${textHead}`}>
              {loading ? "..." : stats.totalCourses}
            </p>
            <p className={`text-xs mt-1 ${textSub}`}>Active curriculums</p>
          </div>
        </div>

        {/* Assessments */}
        <div
          onClick={() => navigate("/faculty/assessments")}
          className={`rounded-2xl border p-5 transition-all hover:shadow-md cursor-pointer ${cardBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${textSub}`}>
              Assessments
            </span>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark
                  ? "bg-purple-950/60 text-purple-400 border border-purple-800/40"
                  : "bg-purple-50 text-purple-600 border border-purple-100"
              }`}
            >
              <ClipboardList size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-2xl sm:text-3xl font-extrabold ${textHead}`}>
              {loading ? "..." : stats.totalAssessments}
            </p>
            <p className={`text-xs mt-1 ${textSub}`}>Quizzes & test modules</p>
          </div>
        </div>

        {/* Pending Verifications */}
        <div
          onClick={() => navigate("/faculty/documents")}
          className={`rounded-2xl border p-5 transition-all hover:shadow-md cursor-pointer ${cardBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${textSub}`}>
              Pending Reviews
            </span>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark
                  ? "bg-amber-950/60 text-amber-400 border border-amber-800/40"
                  : "bg-amber-50 text-amber-600 border border-amber-100"
              }`}
            >
              <FileCheck size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-2xl sm:text-3xl font-extrabold ${textHead}`}>
              {loading ? "..." : stats.pendingVerifications}
            </p>
            <p className={`text-xs mt-1 text-amber-600 font-medium`}>
              Documents requiring signoff
            </p>
          </div>
        </div>
      </div>

      {/* 3. Middle Operational Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions Panel */}
        <div className={`rounded-2xl border p-6 lg:col-span-1 ${cardBg}`}>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-sky-500" />
            <h2 className={`text-base font-bold ${textHead}`}>Quick Tasks</h2>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => navigate("/faculty/students")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-sm font-medium transition cursor-pointer ${
                isDark
                  ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                  : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-3">
                <Users size={17} className="text-blue-500" />
                View Student Directory
              </span>
              <ArrowRight size={16} className={textSub} />
            </button>

            <button
              onClick={() => navigate("/faculty/courses")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-sm font-medium transition cursor-pointer ${
                isDark
                  ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                  : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-3">
                <BookOpen size={17} className="text-sky-500" />
                Explore Course Modules
              </span>
              <ArrowRight size={16} className={textSub} />
            </button>

            <button
              onClick={() => navigate("/faculty/assessments")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-sm font-medium transition cursor-pointer ${
                isDark
                  ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                  : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-3">
                <ClipboardList size={17} className="text-purple-500" />
                Track Assessment Results
              </span>
              <ArrowRight size={16} className={textSub} />
            </button>

            <button
              onClick={() => navigate("/faculty/documents")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-sm font-medium transition cursor-pointer ${
                isDark
                  ? "border-slate-700 bg-slate-750 hover:bg-slate-700 text-slate-200"
                  : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-3">
                <FileCheck size={17} className="text-amber-500" />
                Verify Student Documents
              </span>
              <ArrowRight size={16} className={textSub} />
            </button>
          </div>
        </div>

        {/* PRDM Placement Guidelines for Faculty */}
        <div className={`rounded-2xl border p-6 lg:col-span-2 ${cardBg}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-sky-500" />
              <h2 className={`text-base font-bold ${textHead}`}>
                PRDM Faculty Mentorship Guidelines
              </h2>
            </div>
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                isDark
                  ? "bg-sky-950/80 text-sky-300 border border-sky-800"
                  : "bg-sky-50 text-sky-800 border border-sky-200"
              }`}
            >
              Placement Focus
            </span>
          </div>

          <p className={`text-xs sm:text-sm leading-relaxed mb-4 ${textSub}`}>
            Faculty mentors play an instrumental role in guiding students across
            the 17 core modules of the Placement Readiness & Development Metric
            (PRDM). Ensure students maintain active course participation and
            verified credentials.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div
              className={`p-3.5 rounded-xl border ${
                isDark
                  ? "bg-slate-750 border-slate-700"
                  : "bg-slate-50 border-slate-100"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-sky-500">
                <Clock size={15} />
                <span>Verification Timelines</span>
              </div>
              <p className={`text-xs mt-1.5 leading-relaxed ${textSub}`}>
                Verify uploaded certificates, internship proofs, and awards
                within 5 business days to keep scores synchronized.
              </p>
            </div>

            <div
              className={`p-3.5 rounded-xl border ${
                isDark
                  ? "bg-slate-750 border-slate-700"
                  : "bg-slate-50 border-slate-100"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-blue-500">
                <Users size={15} />
                <span>Class Representative & SPR</span>
              </div>
              <p className={`text-xs mt-1.5 leading-relaxed ${textSub}`}>
                Assign Class Representatives and record student participation
                points in departmental workshops.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
