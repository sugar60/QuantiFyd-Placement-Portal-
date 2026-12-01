import { useState, useEffect } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import {
  Award,
  BookOpen,
  Sparkles,
  Trophy,
  CheckCircle2,
  FileCheck2,
  LoaderCircle,
  RefreshCw,
  Flame,
  TrendingUp,
  Target,
  Lightbulb,
  ShieldCheck,
  Info,
  GraduationCap,
  Sparkle,
  AlertTriangle,
} from "lucide-react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function PRDM() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [progress, setProgress] = useState(0);
  const [prdmData, setPrdmData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch PRDM data
  const fetchPRDM = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/student/prdm", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch PRDM score.");
      }

      const data = await response.json();

      setPrdmData(data);
      setProgress(0);

      setTimeout(() => {
        setProgress(data.overallScore || 0);
      }, 200);
    } catch (err) {
      console.error("PRDM Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPRDM();
  }, []);

  const overallScore = prdmData?.overallScore ?? 0;
  const maxScore = prdmData?.maxScore ?? 100;
  const isReady = overallScore >= 60;
  const remainingPoints = Math.max(0, maxScore - overallScore);

  // Theme-aware reusable styles
  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const innerCardClass = isDark
    ? "bg-slate-700/50 border-slate-700"
    : "bg-slate-50 border-slate-100";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const dividerClass = isDark ? "border-slate-700" : "border-slate-100";

  // Category data from backend with theme stylings
  const categories = prdmData
    ? [
        {
          id: "courses",
          title: "Course Completion",
          shortTitle: "Courses",
          score: prdmData.categories.courses.score,
          max: prdmData.categories.courses.maxScore,
          icon: BookOpen,
          badgeBg: isDark
            ? "bg-blue-500/20 text-blue-300 border border-blue-400/30"
            : "bg-blue-50 text-blue-600 border border-blue-100",
          iconColor: isDark
            ? "text-blue-400 bg-blue-500/15 border border-blue-500/20"
            : "text-blue-600 bg-blue-50 border border-blue-100",
          barColor: "bg-blue-600",
          details: `${prdmData.categories.courses.completedCourses} of ${prdmData.categories.courses.totalCourses} courses completed.`,
          suggestion:
            "Complete your remaining enrolled courses to improve your academic progress.",
        },
        {
          id: "assessments",
          title: "Assessment Performance",
          shortTitle: "Assessments",
          score: prdmData.categories.assessments.score,
          max: prdmData.categories.assessments.maxScore,
          icon: Sparkles,
          badgeBg: isDark
            ? "bg-rose-500/20 text-rose-300 border border-rose-400/30"
            : "bg-rose-50 text-rose-600 border border-rose-100",
          iconColor: isDark
            ? "text-rose-400 bg-rose-500/15 border border-rose-500/20"
            : "text-rose-600 bg-rose-50 border border-rose-100",
          barColor: "bg-rose-600",
          details: `Average assessment score: ${prdmData.categories.assessments.averageScore}%. ${prdmData.categories.assessments.completedAssessments} assessments completed.`,
          suggestion:
            "Attempt pending assessments and work on boosting your scores.",
        },
        {
          id: "loginConsistency",
          title: "Login Consistency",
          shortTitle: "Consistency",
          score: prdmData.categories.loginConsistency.score,
          max: prdmData.categories.loginConsistency.maxScore,
          icon: Flame,
          badgeBg: isDark
            ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
            : "bg-amber-50 text-amber-600 border border-amber-100",
          iconColor: isDark
            ? "text-amber-400 bg-amber-500/15 border border-amber-500/20"
            : "text-amber-600 bg-amber-50 border border-amber-100",
          barColor: "bg-amber-500",
          details: `Current streak: ${prdmData.categories.loginConsistency.currentStreak} days. Longest: ${prdmData.categories.loginConsistency.longestStreak} days.`,
          suggestion:
            "Maintain your daily login streak to earn more consistency points.",
        },
        {
          id: "certificates",
          title: "Verified Certificates",
          shortTitle: "Certificates",
          score: prdmData.categories.certificates.score,
          max: prdmData.categories.certificates.maxScore,
          icon: FileCheck2,
          badgeBg: isDark
            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
            : "bg-emerald-50 text-emerald-600 border border-emerald-100",
          iconColor: isDark
            ? "text-emerald-400 bg-emerald-500/15 border border-emerald-500/20"
            : "text-emerald-600 bg-emerald-50 border border-emerald-100",
          barColor: "bg-emerald-600",
          details: `${prdmData.categories.certificates.verifiedCertificates} verified certificates on record.`,
          suggestion:
            "Upload your eligible certificates and get them verified by the placement team.",
        },
        {
          id: "events",
          title: "Event Participation",
          shortTitle: "Events",
          score: prdmData.categories.events.score,
          max: prdmData.categories.events.maxScore,
          icon: Trophy,
          badgeBg: isDark
            ? "bg-purple-500/20 text-purple-300 border border-purple-400/30"
            : "bg-purple-50 text-purple-600 border border-purple-100",
          iconColor: isDark
            ? "text-purple-400 bg-purple-500/15 border border-purple-500/20"
            : "text-purple-600 bg-purple-50 border border-purple-100",
          barColor: "bg-purple-600",
          details: `${prdmData.categories.events.participatedEvents} campus event registrations.`,
          suggestion:
            "Register for more placement events, workshops and competitions.",
        },
      ]
    : [];

  // Suggestions based on categories with points remaining
  const improvementSuggestions = categories
    .filter((cat) => cat.score < cat.max)
    .sort((a, b) => b.max - b.score - (a.max - a.score))
    .slice(0, 3);

  const scoringGuide = [
    {
      title: "Course Completion",
      points: 25,
      icon: BookOpen,
      iconBg: isDark
        ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
        : "bg-blue-50 text-blue-600 border border-blue-100",
      desc: "Finish your registered academic courses",
    },
    {
      title: "Assessment Performance",
      points: 25,
      icon: Sparkles,
      iconBg: isDark
        ? "bg-rose-500/15 text-rose-400 border border-rose-500/20"
        : "bg-rose-50 text-rose-600 border border-rose-100",
      desc: "Take quizzes & test evaluations",
    },
    {
      title: "Login Consistency",
      points: 10,
      icon: Flame,
      iconBg: isDark
        ? "bg-amber-500/15 text-amber-400 border border-amber-500/20"
        : "bg-amber-50 text-amber-600 border border-amber-100",
      desc: "Keep your daily learning streak active",
    },
    {
      title: "Verified Certificates",
      points: 20,
      icon: FileCheck2,
      iconBg: isDark
        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
        : "bg-emerald-50 text-emerald-600 border border-emerald-100",
      desc: "Upload certified credentials for review",
    },
    {
      title: "Event Participation",
      points: 20,
      icon: Trophy,
      iconBg: isDark
        ? "bg-purple-500/15 text-purple-400 border border-purple-500/20"
        : "bg-purple-50 text-purple-600 border border-purple-100",
      desc: "Attend hackathons, seminars & workshops",
    },
  ];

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
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Header info */}
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-md shrink-0 transition-colors duration-300 ${
                  isDark
                    ? "bg-slate-800 text-blue-400 border border-slate-700"
                    : "bg-white text-blue-600"
                }`}
              >
                <Target size={32} className="sm:w-9 sm:h-9" />
              </div>

              <div>
                <p
                  className={`text-xs sm:text-sm font-medium mb-1 transition-colors duration-300 ${
                    isDark ? "text-blue-300" : "text-blue-100"
                  }`}
                >
                  Placement Readiness & Development Metric
                </p>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  PRDM Score
                </h1>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-xs transition-colors duration-300 ${
                      isDark
                        ? "bg-slate-800/80 text-slate-300 border border-slate-700"
                        : "bg-white/15 text-white border border-white/20"
                    }`}
                  >
                    Track your placement readiness & growth
                  </span>

                  {!loading && !error && prdmData && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md shadow-xs transition-colors duration-300 ${
                        isReady
                          ? isDark
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                            : "bg-emerald-500/90 text-white border border-emerald-300/40"
                          : isDark
                            ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                            : "bg-amber-400/90 text-amber-950 border border-amber-200/50"
                      }`}
                    >
                      {isReady ? (
                        <CheckCircle2 size={13} className="shrink-0" />
                      ) : (
                        <TrendingUp size={13} className="shrink-0" />
                      )}
                      {isReady ? "Placement Ready" : "In Progress"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick stats counter badge */}
            {!loading && !error && prdmData && (
              <div
                className={`flex items-center gap-3 backdrop-blur-md rounded-2xl px-5 py-3 shadow-xs border transition-colors duration-300 ${
                  isDark
                    ? "bg-slate-800/80 border-slate-700 text-slate-100"
                    : "bg-white/10 border-white/20 text-white"
                }`}
              >
                <div className="text-right">
                  <p
                    className={`text-xs ${
                      isDark ? "text-slate-400" : "text-blue-100"
                    }`}
                  >
                    Overall Score
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold leading-tight">
                    {overallScore}
                    <span
                      className={`text-sm font-normal ${
                        isDark ? "text-slate-400" : "text-blue-200"
                      }`}
                    >
                      {" "}
                      / {maxScore}
                    </span>
                  </p>
                </div>
                <div
                  className={`h-9 w-px mx-1 ${
                    isDark ? "bg-slate-700" : "bg-white/20"
                  }`}
                />
                <button
                  onClick={fetchPRDM}
                  title="Refresh Score"
                  aria-label="Refresh score"
                  className={`p-2.5 rounded-xl transition active:scale-95 ${
                    isDark
                      ? "bg-slate-700/80 hover:bg-slate-700 text-slate-200"
                      : "bg-white/10 hover:bg-white/20 text-white"
                  }`}
                >
                  <RefreshCw size={17} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= LOADING ================= */}
      {loading && (
        <div
          className={`flex h-64 items-center justify-center rounded-3xl border shadow-xs ${cardClass}`}
        >
          <div className="flex items-center gap-3 text-slate-400 text-sm font-medium">
            <LoaderCircle size={22} className="animate-spin text-blue-600" />
            Loading your PRDM score & breakdown...
          </div>
        </div>
      )}

      {/* ================= ERROR ================= */}
      {!loading && error && (
        <div
          className={`rounded-3xl border p-10 flex flex-col items-center text-center gap-3 shadow-xs ${
            isDark
              ? "bg-slate-800 border-rose-900/40"
              : "bg-white border-red-200"
          }`}
        >
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isDark ? "bg-rose-500/15 text-rose-400" : "bg-red-50 text-red-600"
            }`}
          >
            <AlertTriangle size={24} />
          </div>
          <h3 className={`text-base font-bold ${headingClass}`}>
            Failed to Load PRDM Score
          </h3>
          <p className={`text-sm max-w-md ${subtextClass}`}>{error}</p>

          <button
            onClick={fetchPRDM}
            className="mt-2 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition shadow-sm active:scale-95"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {/* ================= MAIN CONTENT ================= */}
      {!loading && !error && prdmData && (
        <>
          {/* ================= TOP SCORE SECTION ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Score Showcase Hero */}
            <div
              className={`lg:col-span-2 relative overflow-hidden rounded-3xl p-6 sm:p-8 border shadow-xs flex flex-col justify-between ${cardClass}`}
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex-1 text-center sm:text-left">
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                      isDark
                        ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
                        : "bg-blue-50 text-blue-600 border-blue-100"
                    }`}
                  >
                    <Sparkle size={13} />
                    Current Standing
                  </div>

                  <h2
                    className={`text-xl sm:text-2xl font-bold mt-3 tracking-tight ${headingClass}`}
                  >
                    Comprehensive Readiness Index
                  </h2>

                  <p
                    className={`text-xs sm:text-sm mt-2 max-w-md leading-relaxed ${subtextClass}`}
                  >
                    Evaluated across academics, assessments, continuous login
                    streaks, verified certificates, and campus event
                    participations.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-md">
                    <div className={`rounded-2xl border p-4 ${innerCardClass}`}>
                      <p className="text-xs font-medium text-slate-400">
                        Points Earned
                      </p>
                      <p
                        className={`text-2xl sm:text-3xl font-extrabold mt-1 ${headingClass}`}
                      >
                        {overallScore}
                        <span className="text-xs font-normal text-slate-400">
                          {" "}
                          pts
                        </span>
                      </p>
                    </div>

                    <div className={`rounded-2xl border p-4 ${innerCardClass}`}>
                      <p className="text-xs font-medium text-slate-400">
                        Points Remaining
                      </p>
                      <p className="text-2xl sm:text-3xl font-extrabold text-blue-500 mt-1">
                        {remainingPoints}
                        <span className="text-xs font-normal text-slate-400">
                          {" "}
                          pts
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Wheel */}
                <div className="relative w-40 h-40 sm:w-44 sm:h-44 shrink-0 flex items-center justify-center">
                  <CircularProgressbar
                    value={progress}
                    maxValue={maxScore}
                    text={`${progress}%`}
                    styles={buildStyles({
                      pathTransitionDuration: 1.2,
                      pathColor: isReady ? "#2563EB" : "#F59E0B",
                      trailColor: isDark ? "#334155" : "#F1F5F9",
                      textColor: isDark ? "#F8FAFC" : "#0F172A",
                      textSize: "22px",
                      strokeLinecap: "round",
                    })}
                  />
                </div>
              </div>

              <div
                className={`mt-6 pt-5 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${dividerClass} ${subtextClass}`}
              >
                <span className="flex items-center gap-1.5">
                  <Info
                    size={14}
                    className={isDark ? "text-blue-400" : "text-blue-600"}
                  />
                  Score benchmarks are updated automatically with every logged
                  milestone.
                </span>
                <span
                  className={`font-semibold ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  Target: 100 Points
                </span>
              </div>
            </div>

            {/* Placement Eligibility Card */}
            <div
              className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between ${cardClass}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className={`p-3 rounded-2xl border ${
                      isReady
                        ? isDark
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
                          : "bg-emerald-50 text-emerald-600 border-emerald-100"
                        : isDark
                          ? "bg-amber-500/15 text-amber-400 border-amber-500/20"
                          : "bg-amber-50 text-amber-600 border-amber-100"
                    }`}
                  >
                    <ShieldCheck size={26} />
                  </div>

                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                      isReady
                        ? isDark
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : isDark
                          ? "bg-amber-500/20 text-amber-300 border-amber-400/30"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    {isReady ? "Qualified" : "Target: 60 Pts"}
                  </span>
                </div>

                <h3 className={`text-lg font-bold mt-5 ${headingClass}`}>
                  {isReady ? "Placement Ready!" : "Room for Improvement"}
                </h3>

                <p className={`text-xs mt-2 leading-relaxed ${subtextClass}`}>
                  {isReady
                    ? "Congratulations! You have surpassed the threshold of 60 points required for placement drives."
                    : "You are working toward the minimum 60 PRDM points required to unlock full placement drive eligibility."}
                </p>
              </div>

              <div className={`mt-6 pt-4 border-t ${dividerClass}`}>
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className={`${subtextClass} font-medium`}>
                    Eligibility Threshold
                  </span>
                  <span className={`font-bold ${headingClass}`}>
                    {Math.min(overallScore, 60)} / 60 pts
                  </span>
                </div>

                <div
                  className={`h-2.5 rounded-full overflow-hidden ${
                    isDark ? "bg-slate-700" : "bg-slate-100"
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isReady ? "bg-emerald-500" : "bg-blue-600"
                    }`}
                    style={{
                      width: `${Math.min((overallScore / 60) * 100, 100)}%`,
                    }}
                  />
                </div>

                <p className="text-[11px] text-slate-400 mt-2.5">
                  {isReady
                    ? `You are ${overallScore - 60} points ahead of the baseline benchmark.`
                    : `${60 - overallScore} more points needed to qualify.`}
                </p>
              </div>
            </div>
          </div>

          {/* ================= CATEGORY STAT CARDS ================= */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
                  Performance Summary
                </h2>
                <p className={`text-xs mt-0.5 ${subtextClass}`}>
                  Points distribution across all 5 evaluation pillars.
                </p>
              </div>

              <span
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
                  isDark
                    ? "bg-slate-800 text-slate-300 border-slate-700"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                5 Pillars
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const percentage =
                  cat.max > 0 ? Math.round((cat.score / cat.max) * 100) : 0;

                return (
                  <div
                    key={cat.id}
                    className={`rounded-2xl p-4 border hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between ${cardClass}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className={`p-2.5 rounded-xl ${cat.iconColor}`}>
                          <Icon size={18} />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {percentage}%
                        </span>
                      </div>

                      <h3
                        className={`text-xs font-semibold mt-3 truncate ${
                          isDark ? "text-slate-300" : "text-slate-600"
                        }`}
                      >
                        {cat.shortTitle}
                      </h3>

                      <div className="flex items-baseline gap-1 mt-1">
                        <span
                          className={`text-xl sm:text-2xl font-bold ${headingClass}`}
                        >
                          {cat.score}
                        </span>
                        <span className="text-xs text-slate-400">
                          / {cat.max}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`h-1.5 rounded-full overflow-hidden mt-3 ${
                        isDark ? "bg-slate-700" : "bg-slate-100"
                      }`}
                    >
                      <div
                        className={`h-full ${cat.barColor} rounded-full transition-all duration-700`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ================= DETAILED BREAKDOWN LIST ================= */}
          <div className={`rounded-3xl border p-6 ${cardClass}`}>
            <div
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b ${dividerClass}`}
            >
              <div>
                <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
                  Detailed Score Breakdown
                </h2>
                <p className={`text-xs mt-0.5 ${subtextClass}`}>
                  Understand how your points are earned in each category.
                </p>
              </div>

              <div
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl self-start sm:self-auto border ${
                  isDark
                    ? "bg-slate-700/60 border-slate-700 text-slate-300"
                    : "bg-slate-50 border-slate-100 text-slate-500"
                }`}
              >
                <Info
                  size={14}
                  className={isDark ? "text-blue-400" : "text-blue-600"}
                />
                <span>Max Cap: 100 Pts</span>
              </div>
            </div>

            <div className="space-y-4">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const percentage =
                  cat.max > 0 ? Math.round((cat.score / cat.max) * 100) : 0;

                return (
                  <div
                    key={cat.id}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                      isDark
                        ? "bg-slate-700/40 border-slate-700/70 hover:border-slate-600 hover:bg-slate-700/60"
                        : "bg-slate-50/70 border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`p-3 rounded-2xl shrink-0 ${cat.iconColor}`}
                        >
                          <Icon size={20} />
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className={`text-sm font-bold ${headingClass}`}>
                              {cat.title}
                            </h3>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cat.badgeBg}`}
                            >
                              Max {cat.max} pts
                            </span>
                          </div>

                          <p className={`text-xs mt-1 ${subtextClass}`}>
                            {cat.details}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 sm:text-right shrink-0">
                        <div>
                          <div
                            className={`text-base font-bold ${headingClass}`}
                          >
                            {cat.score}{" "}
                            <span className="text-xs font-normal text-slate-400">
                              / {cat.max} pts
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-slate-400">
                            {percentage}% Completed
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`h-2 rounded-full overflow-hidden mt-3.5 ${
                        isDark ? "bg-slate-700" : "bg-slate-200/70"
                      }`}
                    >
                      <div
                        className={`h-full ${cat.barColor} rounded-full transition-all duration-700`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ================= SUGGESTIONS & GROWTH ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Suggestions */}
            <div
              className={`lg:col-span-2 rounded-3xl border p-6 flex flex-col justify-between ${cardClass}`}
            >
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className={`p-2.5 rounded-xl border ${
                      isDark
                        ? "bg-amber-500/15 text-amber-400 border-amber-500/20"
                        : "bg-amber-50 text-amber-600 border-amber-100"
                    }`}
                  >
                    <Lightbulb size={20} />
                  </div>
                  <div>
                    <h2
                      className={`text-base font-bold ${headingClass}`}
                    >
                      High-Impact Improvement Areas
                    </h2>
                    <p className={`text-xs mt-0.5 ${subtextClass}`}>
                      Recommended steps to maximize your placement readiness
                      score.
                    </p>
                  </div>
                </div>

                {improvementSuggestions.length > 0 ? (
                  <div className="space-y-3">
                    {improvementSuggestions.map((cat) => {
                      const Icon = cat.icon;
                      const remaining = cat.max - cat.score;

                      return (
                        <div
                          key={cat.id}
                          className={`flex items-start gap-3.5 p-3.5 rounded-2xl border transition-all ${
                            isDark
                              ? "bg-slate-700/40 border-slate-700 hover:border-slate-600"
                              : "bg-slate-50 border-slate-100 hover:border-slate-200"
                          }`}
                        >
                          <div
                            className={`p-2.5 rounded-xl shrink-0 ${cat.iconColor}`}
                          >
                            <Icon size={18} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3
                                className={`text-xs font-bold ${headingClass}`}
                              >
                                {cat.title}
                              </h3>
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                                  isDark
                                    ? "text-blue-300 bg-blue-500/20 border-blue-400/30"
                                    : "text-blue-600 bg-blue-50 border-blue-100"
                                }`}
                              >
                                +{remaining} possible points
                              </span>
                            </div>

                            <p
                              className={`text-xs mt-1 leading-relaxed ${subtextClass}`}
                            >
                              {cat.suggestion}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle2
                      size={40}
                      className="text-emerald-500 mx-auto"
                    />
                    <h3 className={`text-sm font-bold mt-3 ${headingClass}`}>
                      Outstanding Accomplishment!
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      You have reached the maximum score across all 5
                      categories.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Growth Potential */}
            <div
              className={`rounded-3xl border p-6 flex flex-col justify-between ${
                isDark
                  ? "bg-linear-to-br from-slate-800 via-slate-800 to-blue-950/40 border-slate-700"
                  : "bg-linear-to-br from-indigo-50 to-blue-50 border-blue-100"
              }`}
            >
              <div>
                <div
                  className={`p-3 rounded-2xl w-fit shadow-xs border ${
                    isDark
                      ? "bg-slate-700 text-blue-400 border-slate-600"
                      : "bg-white text-blue-600 border-blue-100"
                  }`}
                >
                  <TrendingUp size={22} />
                </div>

                <h2 className={`text-lg font-bold mt-5 ${headingClass}`}>
                  Growth Potential
                </h2>

                <p
                  className={`text-xs mt-2 leading-relaxed ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  You currently have{" "}
                  <strong
                    className={`font-semibold ${
                      isDark ? "text-blue-400" : "text-blue-700"
                    }`}
                  >
                    {remainingPoints} points
                  </strong>{" "}
                  available to unlock before reaching the absolute maximum
                  score.
                </p>
              </div>

              <div
                className={`mt-6 pt-4 border-t ${
                  isDark ? "border-slate-700" : "border-blue-100"
                }`}
              >
                <div className="flex justify-between text-xs mb-2">
                  <span className={`${subtextClass} font-medium`}>
                    Total Progress
                  </span>
                  <span
                    className={`font-bold ${
                      isDark ? "text-blue-400" : "text-blue-700"
                    }`}
                  >
                    {overallScore}%
                  </span>
                </div>

                <div
                  className={`h-2.5 rounded-full overflow-hidden shadow-inner ${
                    isDark ? "bg-slate-700" : "bg-white"
                  }`}
                >
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-700"
                    style={{ width: `${overallScore}%` }}
                  />
                </div>

                <div
                  className={`flex items-center gap-1.5 mt-3 text-xs font-semibold ${
                    isDark ? "text-blue-400" : "text-blue-700"
                  }`}
                >
                  <Target size={14} />
                  Keep moving toward 100 points!
                </div>
              </div>
            </div>
          </div>

          {/* ================= SCORING GUIDE ================= */}
          <div className={`rounded-3xl border p-6 ${cardClass}`}>
            <div
              className={`flex items-center gap-3 mb-5 pb-4 border-b ${dividerClass}`}
            >
              <div
                className={`p-2.5 rounded-xl border ${
                  isDark
                    ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
                    : "bg-blue-50 text-blue-600 border-blue-100"
                }`}
              >
                <GraduationCap size={20} />
              </div>

              <div>
                <h2 className={`text-base font-bold ${headingClass}`}>
                  How PRDM is Calculated
                </h2>
                <p className={`text-xs mt-0.5 ${subtextClass}`}>
                  Breakdown of maximum point distribution per category.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {scoringGuide.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className={`p-4 rounded-2xl border transition-all ${
                      isDark
                        ? "bg-slate-700/40 border-slate-700/80 hover:border-slate-600"
                        : "bg-slate-50 border-slate-100 hover:border-slate-200"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl w-fit ${item.iconBg}`}>
                      <Icon size={18} />
                    </div>

                    <h3
                      className={`text-xs font-semibold mt-3 ${
                        isDark ? "text-slate-300" : "text-slate-700"
                      }`}
                    >
                      {item.title}
                    </h3>

                    <p
                      className={`text-lg font-extrabold mt-1 ${headingClass}`}
                    >
                      {item.points}{" "}
                      <span className="text-xs font-medium text-slate-400">
                        pts
                      </span>
                    </p>

                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div
              className={`mt-5 p-4 rounded-2xl border flex items-start gap-3 ${
                isDark
                  ? "bg-blue-950/30 border-blue-900/50 text-blue-300"
                  : "bg-blue-50/70 border-blue-100 text-blue-800"
              }`}
            >
              <Info
                size={17}
                className={`mt-0.5 shrink-0 ${
                  isDark ? "text-blue-400" : "text-blue-600"
                }`}
              />
              <p className="text-xs leading-relaxed">
                The PRDM metric synthesizes multiple data points into a unified
                100-point benchmark. Consistent engagement across courses,
                assessments, and activities guarantees higher placement drive
                prioritization.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
