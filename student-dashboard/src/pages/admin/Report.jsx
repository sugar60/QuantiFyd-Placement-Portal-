import { useEffect, useState } from "react";
import {
  Search,
  Users,
  BookOpen,
  ClipboardList,
  TrendingUp,
  LoaderCircle,
  SlidersHorizontal,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function Report() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  // ----------------------------------
  // Theme Classes
  // ----------------------------------

  const titleClass = isDark ? "text-white" : "text-slate-800";

  const descriptionClass = isDark ? "text-slate-400" : "text-slate-400";

  const secondaryTextClass = isDark ? "text-slate-300" : "text-slate-600";

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200";

  const iconBoxClass = isDark ? "bg-blue-500/10" : "bg-blue-50";

  const iconClass = isDark ? "text-blue-400" : "text-blue-600";

  const inputClass = isDark
    ? "border-slate-600 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
    : "border-slate-200 bg-white text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-100";

  const separatorClass = isDark ? "border-slate-700" : "border-slate-200";

  const tableHeaderClass = isDark
    ? "bg-slate-900 border-slate-700"
    : "bg-slate-50 border-slate-200";

  const tableHeaderTextClass = isDark ? "text-slate-400" : "text-slate-500";

  const tableRowClass = isDark
    ? "border-slate-700 hover:bg-slate-700/50"
    : "border-slate-100 hover:bg-slate-50";

  const tablePrimaryTextClass = isDark ? "text-slate-200" : "text-slate-800";

  const tableSecondaryTextClass = isDark ? "text-slate-400" : "text-slate-400";

  const progressTrackClass = isDark ? "bg-slate-700" : "bg-slate-100";

  const scoreBadgeClass = isDark
    ? "bg-blue-500/10 text-blue-300"
    : "bg-blue-50 text-blue-600";

  const footerClass = isDark
    ? "border-slate-700 bg-slate-900/60"
    : "border-slate-100 bg-slate-50/50";

  const emptyIconClass = isDark ? "text-slate-600" : "text-slate-300";

  // ----------------------------------
  // Fetch Student Performance
  // ----------------------------------

  const fetchStudentPerformance = async () => {
    try {
      setLoading(true);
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

      if (!response.ok) {
        throw new Error("Failed to fetch student performance.");
      }

      const data = await response.json();

      setStudents(data.students || []);
    } catch (error) {
      console.error("Student performance error:", error);
      setError(
        error.message || "Something went wrong while loading student reports.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentPerformance();
  }, []);

  // ----------------------------------
  // Search and Filter
  // ----------------------------------

  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      student.name?.toLowerCase().includes(searchText) ||
      student.email?.toLowerCase().includes(searchText);

    let matchesFilter = true;

    if (filter === "courses-completed") {
      matchesFilter =
        Number(student.totalCourses) > 0 &&
        Number(student.completedCourses) === Number(student.totalCourses);
    }

    if (filter === "courses-progress") {
      matchesFilter =
        Number(student.totalCourses) > 0 &&
        Number(student.completedCourses) < Number(student.totalCourses);
    }

    if (filter === "assessments-completed") {
      matchesFilter =
        Number(student.totalAssessments) > 0 &&
        Number(student.completedAssessments) ===
          Number(student.totalAssessments);
    }

    if (filter === "assessments-pending") {
      matchesFilter =
        Number(student.totalAssessments) > 0 &&
        Number(student.completedAssessments) < Number(student.totalAssessments);
    }

    return matchesSearch && matchesFilter;
  });

  // ----------------------------------
  // Summary Statistics
  // ----------------------------------

  const completedCoursesCount = students.filter(
    (student) =>
      Number(student.totalCourses) > 0 &&
      Number(student.completedCourses) === Number(student.totalCourses),
  ).length;

  const completedAssessmentsCount = students.filter(
    (student) =>
      Number(student.totalAssessments) > 0 &&
      Number(student.completedAssessments) === Number(student.totalAssessments),
  ).length;

  const averageAssessmentScore =
    students.length > 0
      ? Math.round(
          students.reduce(
            (sum, student) => sum + (Number(student.assessmentAverage) || 0),
            0,
          ) / students.length,
        )
      : 0;

  // ----------------------------------
  // Summary Card Component
  // ----------------------------------

  const SummaryCard = ({ icon: Icon, value, label }) => (
    <div
      className={`rounded-2xl border p-5 shadow-sm transition-colors duration-200 ${cardClass}`}
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBoxClass}`}
      >
        <Icon size={20} className={iconClass} />
      </div>

      <p className={`mt-4 text-2xl font-bold ${titleClass}`}>{value}</p>

      <p className={`mt-1 text-xs ${descriptionClass}`}>{label}</p>
    </div>
  );

  // ----------------------------------
  // Main UI
  // ----------------------------------

  return (
    <div className="space-y-7">
      <BackButton to="/admin" />

      {/* HEADER */}
      <div>
        <h1 className={`text-2xl font-bold ${titleClass}`}>
          Student Performance
        </h1>

        <p className={`mt-1 text-sm ${descriptionClass}`}>
          Monitor course progress and assessment performance of students.
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          icon={Users}
          value={students.length}
          label="Total Students"
        />

        <SummaryCard
          icon={BookOpen}
          value={completedCoursesCount}
          label="Course Complete"
        />

        <SummaryCard
          icon={ClipboardList}
          value={completedAssessmentsCount}
          label="Assessments Complete"
        />

        <SummaryCard
          icon={TrendingUp}
          value={`${averageAssessmentScore}%`}
          label="Average Assessment Score"
        />
      </div>

      {/* TABLE CONTAINER */}
      <div
        className={`overflow-hidden rounded-2xl border shadow-sm transition-colors duration-200 ${cardClass}`}
      >
        {/* SEARCH AND FILTER */}
        <div className={`border-b p-5 ${separatorClass}`}>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* SEARCH */}
            <div className="relative w-full md:max-w-md">
              <Search
                size={18}
                className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${tableSecondaryTextClass}`}
              />

              <input
                type="text"
                placeholder="Search student..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none transition focus:ring-4 ${inputClass}`}
              />
            </div>

            {/* FILTER */}
            <div className="relative w-full md:w-64">
              <SlidersHorizontal
                size={17}
                className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${tableSecondaryTextClass}`}
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className={`w-full cursor-pointer appearance-none rounded-xl border py-3 pl-11 pr-10 text-sm outline-none transition focus:ring-4 ${inputClass}`}
              >
                <option value="all">All Students</option>

                <option value="courses-completed">Courses Completed</option>

                <option value="courses-progress">Courses In Progress</option>

                <option value="assessments-completed">
                  Assessments Completed
                </option>

                <option value="assessments-pending">Assessments Pending</option>
              </select>

              <div
                className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs ${tableSecondaryTextClass}`}
              >
                ▼
              </div>
            </div>
          </div>
        </div>

        {/* LOADING STATE */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle size={28} className="animate-spin text-blue-500" />

            <p className={`mt-3 text-sm ${descriptionClass}`}>
              Loading student performance...
            </p>
          </div>
        ) : error ? (
          /* ERROR STATE */
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full ${
                isDark ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-500"
              }`}
            >
              <Users size={24} />
            </div>

            <p className={`mt-3 text-sm font-semibold ${titleClass}`}>
              Unable to load student reports
            </p>

            <p className={`mt-1 text-xs ${descriptionClass}`}>{error}</p>

            <button
              type="button"
              onClick={fetchStudentPerformance}
              className="mt-5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredStudents.length === 0 ? (
          /* EMPTY STATE */
          <div className="py-16 text-center">
            <Users size={42} className={`mx-auto ${emptyIconClass}`} />

            <p className={`mt-3 text-sm font-medium ${secondaryTextClass}`}>
              No students found
            </p>

            <p className={`mt-1 text-xs ${descriptionClass}`}>
              Try changing your search or filter.
            </p>

            {(search || filter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-4 text-sm font-semibold text-blue-500 transition hover:text-blue-400"
              >
                Clear search and filters
              </button>
            )}
          </div>
        ) : (
          /* STUDENT TABLE */
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${tableHeaderClass}`}>
                  <th
                    className={`whitespace-nowrap px-6 py-4 text-left text-xs font-semibold ${tableHeaderTextClass}`}
                  >
                    Student
                  </th>

                  <th
                    className={`whitespace-nowrap px-6 py-4 text-left text-xs font-semibold ${tableHeaderTextClass}`}
                  >
                    Courses
                  </th>

                  <th
                    className={`whitespace-nowrap px-6 py-4 text-left text-xs font-semibold ${tableHeaderTextClass}`}
                  >
                    Course Progress
                  </th>

                  <th
                    className={`whitespace-nowrap px-6 py-4 text-left text-xs font-semibold ${tableHeaderTextClass}`}
                  >
                    Assessments
                  </th>

                  <th
                    className={`whitespace-nowrap px-6 py-4 text-left text-xs font-semibold ${tableHeaderTextClass}`}
                  >
                    Avg. Score
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => {
                  const totalCourses = Number(student.totalCourses) || 0;

                  const completedCourses =
                    Number(student.completedCourses) || 0;

                  const totalAssessments =
                    Number(student.totalAssessments) || 0;

                  const completedAssessments =
                    Number(student.completedAssessments) || 0;

                  const courseProgress = Math.min(
                    Math.max(Number(student.courseProgress) || 0, 0),
                    100,
                  );

                  const assessmentAverage = Math.min(
                    Math.max(Number(student.assessmentAverage) || 0, 0),
                    100,
                  );

                  return (
                    <tr
                      key={student.id}
                      onClick={() =>
                        navigate(`/admin/reports/student/${student.id}`)
                      }
                      className={`group cursor-pointer border-b transition-colors duration-150 last:border-0 ${tableRowClass}`}
                    >
                      {/* STUDENT */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${iconBoxClass} ${iconClass}`}
                          >
                            {student.name?.charAt(0).toUpperCase() || "S"}
                          </div>

                          <div className="min-w-0">
                            <p
                              className={`truncate font-semibold transition group-hover:text-blue-500 ${tablePrimaryTextClass}`}
                            >
                              {student.name || "Unnamed Student"}
                            </p>

                            <p
                              className={`mt-0.5 truncate text-xs ${tableSecondaryTextClass}`}
                            >
                              {student.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* COURSES */}
                      <td className="whitespace-nowrap px-6 py-5">
                        <span
                          className={`text-sm font-semibold ${tablePrimaryTextClass}`}
                        >
                          {completedCourses}
                        </span>

                        <span className={`text-sm ${tableSecondaryTextClass}`}>
                          {" "}
                          / {totalCourses}
                        </span>
                      </td>

                      {/* COURSE PROGRESS */}
                      <td className="min-w-45 px-6 py-5">
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span
                            className={`text-xs ${tableSecondaryTextClass}`}
                          >
                            Progress
                          </span>

                          <span
                            className={`text-xs font-semibold ${tablePrimaryTextClass}`}
                          >
                            {courseProgress}%
                          </span>
                        </div>

                        <div
                          className={`h-2 overflow-hidden rounded-full ${progressTrackClass}`}
                        >
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all duration-300"
                            style={{
                              width: `${courseProgress}%`,
                            }}
                          />
                        </div>
                      </td>

                      {/* ASSESSMENTS */}
                      <td className="whitespace-nowrap px-6 py-5">
                        <span
                          className={`text-sm font-semibold ${tablePrimaryTextClass}`}
                        >
                          {completedAssessments}
                        </span>

                        <span className={`text-sm ${tableSecondaryTextClass}`}>
                          {" "}
                          / {totalAssessments}
                        </span>
                      </td>

                      {/* AVERAGE SCORE */}
                      <td className="whitespace-nowrap px-6 py-5">
                        <span
                          className={`inline-flex items-center rounded-lg px-3 py-1.5 text-sm font-bold ${scoreBadgeClass}`}
                        >
                          {assessmentAverage}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* FOOTER */}
        {!loading && !error && filteredStudents.length > 0 && (
          <div className={`border-t px-6 py-4 ${footerClass}`}>
            <p className={`text-xs ${descriptionClass}`}>
              Showing{" "}
              <span className={`font-semibold ${secondaryTextClass}`}>
                {filteredStudents.length}
              </span>{" "}
              of{" "}
              <span className={`font-semibold ${secondaryTextClass}`}>
                {students.length}
              </span>{" "}
              students
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
