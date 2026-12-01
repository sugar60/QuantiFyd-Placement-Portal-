import { useEffect, useState } from "react";
import {
  Trophy,
  BookOpen,
  ClipboardList,
  TrendingUp,
  Users,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function AdminStudentPerformance() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPerformance = async () => {
    try {
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/admin/student-performance",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch student performance");
      }

      setStudents(data.students || []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, []);

  const totalCourses = students.reduce(
    (total, student) => total + (Number(student.totalCourses) || 0),
    0,
  );

  const completedCourses = students.reduce(
    (total, student) => total + (Number(student.completedCourses) || 0),
    0,
  );

  const totalAssessments = students.reduce(
    (total, student) => total + (Number(student.totalAssessments) || 0),
    0,
  );

  const completedAssessments = students.reduce(
    (total, student) => total + (Number(student.completedAssessments) || 0),
    0,
  );

  const overallCourseProgress = totalCourses
    ? Math.round((completedCourses / totalCourses) * 100)
    : 0;

  const overallAssessmentProgress = totalAssessments
    ? Math.round((completedAssessments / totalAssessments) * 100)
    : 0;

  const averageScore = students.length
    ? (
        students.reduce(
          (sum, s) => sum + (Number(s.assessmentAverage) || 0),
          0,
        ) / students.length
      ).toFixed(1)
    : 0;

  const cardClass = isDark
    ? "bg-slate-800/90 border-slate-700/80 shadow-slate-950/20"
    : "bg-white border-slate-200/90 shadow-slate-100";

  const headingClass = isDark ? "text-slate-100" : "text-slate-900";
  const mutedClass = isDark ? "text-slate-400" : "text-slate-500";

  const kpis = [
    {
      title: "Course Progress",
      value: `${overallCourseProgress}%`,
      subtitle: `${completedCourses}/${totalCourses} completed`,
      Icon: BookOpen,
    },
    {
      title: "Assessments",
      value: `${overallAssessmentProgress}%`,
      subtitle: `${completedAssessments}/${totalAssessments} passed`,
      Icon: ClipboardList,
    },
    {
      title: "Cohort Average",
      value: `${averageScore}%`,
      subtitle: "All tests combined",
      Icon: TrendingUp,
    },
    {
      title: "Tracked Learners",
      value: students.length,
      subtitle: "Active students",
      Icon: Users,
    },
  ];

  return (
    <div
      className={`h-full rounded-2xl border shadow-sm p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${cardClass}`}
    >
      {/* Decorative ambient background glow */}
      <div
        className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-20 dark:opacity-10 bg-blue-500"
        aria-hidden="true"
      />

      <div className="flex flex-col flex-1 min-h-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isDark
                  ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
                  : "bg-blue-50 text-blue-600 border border-blue-100"
              }`}
            >
              <Trophy size={20} />
            </div>

            <div>
              <h2 className={`text-lg font-bold tracking-tight ${headingClass}`}>
                Student Performance
              </h2>
              <p className={`text-xs mt-0.5 ${mutedClass}`}>
                Key learning milestones & cohort metrics
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchPerformance}
            disabled={loading}
            title="Refresh"
            className={`p-2 rounded-xl border transition-all ${
              isDark
                ? "border-slate-700/80 bg-slate-900/40 text-slate-400 hover:text-white hover:bg-slate-700"
                : "border-slate-200 bg-slate-50 text-slate-500 hover:text-blue-600 hover:bg-slate-100"
            }`}
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Content Body */}
        {error ? (
          <div
            className={`flex items-center gap-2 p-3 rounded-xl text-xs border my-auto ${
              isDark
                ? "bg-blue-500/10 border-blue-500/20 text-blue-300"
                : "bg-blue-50 border-blue-200 text-blue-700"
            }`}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 items-stretch relative z-10">
            {kpis.map(({ title, value, subtitle, Icon }) => (
              <div
                key={title}
                className={`flex items-center gap-3 rounded-xl border p-3.5 transition-all ${
                  isDark
                    ? "bg-slate-900/40 border-slate-700/60 hover:bg-slate-700/40"
                    : "bg-slate-50/70 border-slate-100 hover:bg-white hover:border-blue-200 hover:shadow-sm"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    isDark
                      ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
                      : "bg-blue-50 text-blue-600 border-blue-100"
                  }`}
                >
                  <Icon size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-medium truncate ${mutedClass}`}>
                    {title}
                  </p>
                  <p
                    className={`text-lg font-bold tracking-tight truncate ${headingClass}`}
                  >
                    {loading ? "..." : value}
                  </p>
                  <p className={`text-[10px] truncate ${mutedClass}`}>
                    {subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className={`mt-4 pt-3 border-t flex items-center justify-between text-xs relative z-10 ${
          isDark ? "border-slate-700/80" : "border-slate-100"
        }`}
      >
        <span className={mutedClass}>Aggregated performance summary</span>

        <button
          type="button"
          onClick={() => navigate("/admin/students")}
          className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          <span>All Students</span>
          <ArrowUpRight size={13} />
        </button>
      </div>
    </div>
  );
}
