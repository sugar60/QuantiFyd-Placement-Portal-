import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import BackButton from "../../components/dashboard/BackButton";
import {
  User,
  Mail,
  BookOpen,
  ClipboardList,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function StudentReport() {
  const { studentId } = useParams();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ----------------------------------
  // Theme Classes
  // ----------------------------------

  const titleClass = isDark ? "text-white" : "text-slate-800";

  const descriptionClass = isDark ? "text-slate-400" : "text-slate-500";

  const mutedClass = isDark ? "text-slate-500" : "text-slate-400";

  const secondaryTextClass = isDark ? "text-slate-300" : "text-slate-600";

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200";

  const iconBoxClass = isDark
    ? "bg-blue-500/10 text-blue-400"
    : "bg-blue-50 text-blue-600";

  const violetIconBoxClass = isDark
    ? "bg-violet-500/10 text-violet-400"
    : "bg-violet-50 text-violet-600";

  const separatorClass = isDark ? "border-slate-700" : "border-slate-100";

  const progressTrackClass = isDark ? "bg-slate-700" : "bg-slate-100";

  const innerCardClass = isDark
    ? "border-slate-700 hover:border-blue-500/50"
    : "border-slate-200 hover:border-blue-200";

  const neutralBoxClass = isDark
    ? "bg-slate-900 border-slate-700"
    : "bg-slate-50 border-slate-100";

  const neutralBadgeClass = isDark
    ? "bg-slate-700 text-slate-300"
    : "bg-slate-100 text-slate-600";

  const blueBadgeClass = isDark
    ? "bg-blue-500/10 text-blue-300"
    : "bg-blue-50 text-blue-600";

  const greenBadgeClass = isDark
    ? "bg-emerald-500/10 text-emerald-300"
    : "bg-emerald-50 text-emerald-600";

  const amberBadgeClass = isDark
    ? "bg-amber-500/10 text-amber-300"
    : "bg-amber-50 text-amber-600";

  const redBadgeClass = isDark
    ? "bg-red-500/10 text-red-300"
    : "bg-red-50 text-red-600";

  const blueNoticeClass = isDark
    ? "bg-blue-500/10 border-blue-500/20 text-blue-300"
    : "bg-blue-50 border-blue-100 text-blue-700";

  const amberNoticeClass = isDark
    ? "bg-amber-500/10 border-amber-500/20 text-amber-300"
    : "bg-amber-50 border-amber-100 text-amber-700";

  // ----------------------------------
  // Fetch Student Report
  // ----------------------------------

  useEffect(() => {
    const fetchStudentReport = async () => {
      try {
        setLoading(true);
        setError("");
        setReport(null);

        const token = localStorage.getItem("token");

        const response = await fetch(
          `http://localhost:5000/api/admin/student-performance/${studentId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Failed to fetch student report.");
        }

        const data = await response.json();
        setReport(data);
      } catch (error) {
        console.error("Student report error:", error);

        setError(
          error.message || "Something went wrong while loading the report.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudentReport();
  }, [studentId]);

  // ----------------------------------
  // Loading State
  // ----------------------------------

  if (loading) {
    return (
      <div className="space-y-6">
        <BackButton to="/admin/reports" />

        <div
          className={`flex min-h-100 flex-col items-center justify-center rounded-2xl border shadow-sm ${cardClass}`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10">
            <ClipboardList size={25} className="animate-pulse text-blue-500" />
          </div>

          <p className={`mt-4 text-sm font-medium ${descriptionClass}`}>
            Loading student report...
          </p>
        </div>
      </div>
    );
  }

  // ----------------------------------
  // Error State
  // ----------------------------------

  if (!report) {
    return (
      <div className="space-y-6">
        <BackButton to="/admin/reports" />

        <div
          className={`flex min-h-100 flex-col items-center justify-center rounded-2xl border p-6 text-center shadow-sm ${cardClass}`}
        >
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full ${
              isDark ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-500"
            }`}
          >
            <User size={25} />
          </div>

          <h2 className={`mt-4 text-lg font-bold ${titleClass}`}>
            Failed to load student report
          </h2>

          <p className={`mt-2 max-w-md text-sm ${descriptionClass}`}>
            {error || "The requested student report could not be found."}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const student = report.student || {};
  const summary = report.summary || {};
  const courses = report.courses || [];
  const assessments = report.assessments || [];

  // ----------------------------------
  // Safe Progress Values
  // ----------------------------------

  const getProgress = (value) => Math.min(Math.max(Number(value) || 0, 0), 100);

  const getInitial = (name) => name?.trim()?.charAt(0)?.toUpperCase() || "S";

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ----------------------------------
  // Summary Card Component
  // ----------------------------------

  const SummaryCard = ({ icon: Icon, label, value, description }) => (
    <div
      className={`group rounded-2xl border p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${cardClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={`text-sm font-medium ${descriptionClass}`}>{label}</p>

          <p className={`mt-2 text-3xl font-bold ${titleClass}`}>{value}</p>

          <p className={`mt-2 text-xs ${mutedClass}`}>{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${iconBoxClass}`}
        >
          <Icon size={22} />
        </div>
      </div>
    </div>
  );

  // ----------------------------------
  // Main UI
  // ----------------------------------

  return (
    <div className="space-y-6">
      <BackButton to="/admin/reports" />

      {/* HEADER */}
      <div>
        <h1 className={`text-2xl font-bold ${titleClass}`}>Student Report</h1>

        <p className={`mt-1 text-sm ${descriptionClass}`}>
          Detailed performance overview
        </p>
      </div>

      {/* STUDENT INFORMATION */}
      <div className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${cardClass}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${iconBoxClass}`}
            >
              <User size={28} />
            </div>

            <div className="min-w-0">
              <h2 className={`text-xl font-bold ${titleClass}`}>
                {student.name || "Unnamed Student"}
              </h2>

              <div
                className={`mt-1 flex items-center gap-2 text-sm ${descriptionClass}`}
              >
                <Mail size={15} className="shrink-0" />

                <span className="break-all">
                  {student.email || "No email available"}
                </span>
              </div>

              <p className={`mt-1 text-xs ${mutedClass}`}>
                Student ID: {student.id ?? "—"}
              </p>
            </div>
          </div>

          <div className="sm:ml-auto">
            <span
              className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold ${blueBadgeClass}`}
            >
              Admin Report
            </span>
          </div>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={BookOpen}
          label="Total Courses"
          value={summary.totalCourses ?? 0}
          description="Courses enrolled"
        />

        <SummaryCard
          icon={CheckCircle2}
          label="Completed Courses"
          value={summary.completedCourses ?? 0}
          description="Successfully completed"
        />

        <SummaryCard
          icon={TrendingUp}
          label="Course Progress"
          value={`${getProgress(summary.courseProgress)}%`}
          description="Overall learning progress"
        />

        <SummaryCard
          icon={ClipboardList}
          label="Assessment Average"
          value={`${getProgress(summary.assessmentAverage)}%`}
          description="Average assessment score"
        />
      </div>

      {/* ---------------------------------- */}
      {/* COURSES SECTION */}
      {/* ---------------------------------- */}

      <div
        className={`overflow-hidden rounded-2xl border shadow-sm ${cardClass}`}
      >
        {/* Section Header */}
        <div
          className={`flex flex-col gap-3 border-b px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${separatorClass}`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBoxClass}`}
            >
              <BookOpen size={20} />
            </div>

            <div>
              <h2 className={`text-lg font-bold ${titleClass}`}>Courses</h2>

              <p className={`mt-0.5 text-sm ${descriptionClass}`}>
                Student course progress and completion
              </p>
            </div>
          </div>

          <div
            className={`w-fit rounded-lg border px-3 py-1.5 ${
              isDark
                ? "border-slate-700 bg-slate-900"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <span className={`text-xs font-semibold ${secondaryTextClass}`}>
              {courses.length} {courses.length === 1 ? "Course" : "Courses"}
            </span>
          </div>
        </div>

        {/* Empty Courses State */}
        {courses.length === 0 ? (
          <div className="p-10 text-center">
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                isDark ? "bg-slate-700" : "bg-slate-50"
              }`}
            >
              <BookOpen size={28} className={emptyIconClass} />
            </div>

            <p className={`mt-4 text-sm font-semibold ${secondaryTextClass}`}>
              No courses found
            </p>

            <p className={`mt-1 text-xs ${descriptionClass}`}>
              This student is not enrolled in any courses.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-2 sm:p-6">
            {courses.map((course) => {
              const isCompleted = course.status === "completed";
              const progress = getProgress(course.progress);

              return (
                <div
                  key={course.id}
                  className={`group rounded-2xl border p-5 transition-all duration-200 hover:shadow-md ${innerCardClass}`}
                >
                  {/* Course Details */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className={`truncate font-semibold ${titleClass}`}>
                        {course.title || "Untitled Course"}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium ${blueBadgeClass}`}
                        >
                          {course.category || "General"}
                        </span>

                        <span className={`text-xs ${descriptionClass}`}>
                          {course.duration || "Duration unavailable"}
                        </span>
                      </div>
                    </div>

                    {isCompleted ? (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${greenBadgeClass}`}
                      >
                        <CheckCircle2 size={14} />
                        Completed
                      </span>
                    ) : (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${amberBadgeClass}`}
                      >
                        <TrendingUp size={14} />
                        In Progress
                      </span>
                    )}
                  </div>

                  {/* Course Progress */}
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between">
                      <p className={`text-xs font-medium ${descriptionClass}`}>
                        Course Progress
                      </p>

                      <p className={`text-sm font-bold ${titleClass}`}>
                        {progress}%
                      </p>
                    </div>

                    <div
                      className={`h-2.5 w-full overflow-hidden rounded-full ${progressTrackClass}`}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCompleted ? "bg-emerald-500" : "bg-blue-600"
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Course Dates */}
                  <div
                    className={`mt-6 grid grid-cols-2 gap-4 border-t pt-4 ${separatorClass}`}
                  >
                    <div>
                      <p
                        className={`text-[11px] font-medium uppercase tracking-wide ${mutedClass}`}
                      >
                        Enrolled
                      </p>

                      <p
                        className={`mt-1 text-sm font-medium ${secondaryTextClass}`}
                      >
                        {formatDate(course.enrolled_at)}
                      </p>
                    </div>

                    <div>
                      <p
                        className={`text-[11px] font-medium uppercase tracking-wide ${mutedClass}`}
                      >
                        Completed
                      </p>

                      <p
                        className={`mt-1 text-sm font-medium ${secondaryTextClass}`}
                      >
                        {formatDate(course.completed_at)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ---------------------------------- */}
      {/* ASSESSMENTS SECTION */}
      {/* ---------------------------------- */}

      <div
        className={`overflow-hidden rounded-2xl border shadow-sm ${cardClass}`}
      >
        {/* Section Header */}
        <div
          className={`flex flex-col gap-3 border-b px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${separatorClass}`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${violetIconBoxClass}`}
            >
              <ClipboardList size={20} />
            </div>

            <div>
              <h2 className={`text-lg font-bold ${titleClass}`}>Assessments</h2>

              <p className={`mt-0.5 text-sm ${descriptionClass}`}>
                Student assessment performance and results
              </p>
            </div>
          </div>

          <div
            className={`w-fit rounded-lg border px-3 py-1.5 ${
              isDark
                ? "border-slate-700 bg-slate-900"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <span className={`text-xs font-semibold ${secondaryTextClass}`}>
              {assessments.length}{" "}
              {assessments.length === 1 ? "Assessment" : "Assessments"}
            </span>
          </div>
        </div>

        {/* Empty Assessments State */}
        {assessments.length === 0 ? (
          <div className="p-10 text-center">
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                isDark ? "bg-slate-700" : "bg-slate-50"
              }`}
            >
              <ClipboardList size={28} className={emptyIconClass} />
            </div>

            <p className={`mt-4 text-sm font-semibold ${secondaryTextClass}`}>
              No assessments found
            </p>

            <p className={`mt-1 text-xs ${descriptionClass}`}>
              This student has no assessments for their enrolled courses.
            </p>
          </div>
        ) : (
          <div className="space-y-4 p-5 sm:p-6">
            {assessments.map((assessment) => {
              const isCompleted = assessment.status === "completed";
              const isInProgress = assessment.status === "in_progress";

              const score =
                assessment.score === null ||
                assessment.score === undefined ||
                assessment.score === ""
                  ? null
                  : Number(assessment.score);

              const passingMarks = Number(assessment.passing_marks);

              const isPassed =
                isCompleted &&
                score !== null &&
                Number.isFinite(score) &&
                Number.isFinite(passingMarks) &&
                score >= passingMarks;

              let statusLabel = "Pending";
              let statusClass = amberBadgeClass;

              if (isInProgress) {
                statusLabel = "In Progress";
                statusClass = blueBadgeClass;
              } else if (isCompleted && isPassed) {
                statusLabel = "Passed";
                statusClass = greenBadgeClass;
              } else if (isCompleted) {
                statusLabel = "Failed";
                statusClass = redBadgeClass;
              }

              return (
                <div
                  key={assessment.id ?? assessment.assessment_id}
                  className={`rounded-2xl border p-5 transition-all duration-200 hover:shadow-md ${innerCardClass}`}
                >
                  {/* Assessment Header */}
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <h3 className={`truncate font-semibold ${titleClass}`}>
                        {assessment.title || "Untitled Assessment"}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium ${blueBadgeClass}`}
                        >
                          {assessment.course_title || "Course"}
                        </span>

                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize ${neutralBadgeClass}`}
                        >
                          {assessment.type || "Assessment"}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${statusClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isCompleted
                              ? isPassed
                                ? "bg-emerald-500"
                                : "bg-red-500"
                              : isInProgress
                                ? "bg-blue-500"
                                : "bg-amber-500"
                          }`}
                        />

                        {statusLabel}
                      </span>
                    </div>
                  </div>

                  {/* Completed Assessment Results */}
                  {isCompleted ? (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {/* Score */}
                      <div
                        className={`rounded-xl border p-4 ${neutralBoxClass}`}
                      >
                        <p
                          className={`text-[11px] font-medium uppercase tracking-wide ${mutedClass}`}
                        >
                          Score
                        </p>

                        <p className={`mt-1 text-xl font-bold ${titleClass}`}>
                          {score ?? "—"}

                          <span className={`text-sm font-medium ${mutedClass}`}>
                            {" "}
                            / {assessment.total_marks ?? "—"}
                          </span>
                        </p>
                      </div>

                      {/* Percentage */}
                      <div
                        className={`rounded-xl border p-4 ${neutralBoxClass}`}
                      >
                        <p
                          className={`text-[11px] font-medium uppercase tracking-wide ${mutedClass}`}
                        >
                          Percentage
                        </p>

                        <p
                          className={`mt-1 text-xl font-bold ${
                            isPassed
                              ? isDark
                                ? "text-emerald-300"
                                : "text-emerald-600"
                              : isDark
                                ? "text-red-300"
                                : "text-red-600"
                          }`}
                        >
                          {assessment.percentage ?? "—"}%
                        </p>
                      </div>

                      {/* Passing Marks */}
                      <div
                        className={`rounded-xl border p-4 ${neutralBoxClass}`}
                      >
                        <p
                          className={`text-[11px] font-medium uppercase tracking-wide ${mutedClass}`}
                        >
                          Passing Marks
                        </p>

                        <p className={`mt-1 text-xl font-bold ${titleClass}`}>
                          {assessment.passing_marks ?? "—"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* Pending / In Progress Notice */
                    <div
                      className={`mt-5 rounded-xl border p-4 ${
                        isInProgress ? blueNoticeClass : amberNoticeClass
                      }`}
                    >
                      <p className="text-sm font-medium">
                        {isInProgress
                          ? "The student has started this assessment but has not completed it yet."
                          : "This assessment has not been attempted yet."}
                      </p>
                    </div>
                  )}

                  {/* Assessment Dates and Result */}
                  <div
                    className={`mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t pt-4 ${separatorClass}`}
                  >
                    <div>
                      <p
                        className={`text-[11px] font-medium uppercase tracking-wide ${mutedClass}`}
                      >
                        Due Date
                      </p>

                      <p
                        className={`mt-1 text-sm font-medium ${secondaryTextClass}`}
                      >
                        {formatDate(assessment.due_date)}
                      </p>
                    </div>

                    <div>
                      <p
                        className={`text-[11px] font-medium uppercase tracking-wide ${mutedClass}`}
                      >
                        Completed
                      </p>

                      <p
                        className={`mt-1 text-sm font-medium ${secondaryTextClass}`}
                      >
                        {formatDate(assessment.completed_at)}
                      </p>
                    </div>

                    {isCompleted && (
                      <div>
                        <p
                          className={`text-[11px] font-medium uppercase tracking-wide ${mutedClass}`}
                        >
                          Result
                        </p>

                        <p
                          className={`mt-1 text-sm font-semibold ${
                            isPassed
                              ? isDark
                                ? "text-emerald-300"
                                : "text-emerald-600"
                              : isDark
                                ? "text-red-300"
                                : "text-red-600"
                          }`}
                        >
                          {isPassed ? "Passed" : "Failed"}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
