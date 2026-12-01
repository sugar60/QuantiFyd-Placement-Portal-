import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Clock,
  Tag,
  Search,
  GraduationCap,
  X,
  CheckCircle2,
  ChevronRight,
  PlayCircle,
  Trophy,
} from "lucide-react";
import BackButton from "../../components/dashboard/BackButton";
import CourseLearning from "../../components/dashboard/CourseLearning";
import { useTheme } from "../../context/ThemeContext";

export default function Courses() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [learningCourse, setLearningCourse] = useState(null);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const getCourses = async () => {
      const token = localStorage.getItem("token");

      try {
        const response = await fetch(
          "http://localhost:5000/api/student/courses",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (response.ok) {
          setCourses(data.courses || []);
        }
      } catch (error) {
        console.error("Courses error:", error);
      }
    };

    getCourses();
  }, []);

  const handleEnroll = async () => {
    if (!selectedCourse) return;

    const token = localStorage.getItem("token");

    try {
      setEnrolling(true);

      const response = await fetch(
        `http://localhost:5000/api/student/courses/${selectedCourse.id}/enroll`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to enroll");
      }

      // Update the selected course in the modal
      setSelectedCourse((prevCourse) => ({
        ...prevCourse,
        status: "enrolled",
        progress: 0,
      }));

      // Update the course in the courses list
      setCourses((prevCourses) =>
        prevCourses.map((course) =>
          course.id === selectedCourse.id
            ? {
                ...course,
                status: "enrolled",
                progress: 0,
              }
            : course,
        ),
      );
    } catch (error) {
      console.error("Enrollment error:", error);
    } finally {
      setEnrolling(false);
    }
  };

  const filteredCourses = courses.filter((course) => {
    const matchSearch =
      course.title?.toLowerCase().includes(search.toLowerCase()) ||
      course.category?.toLowerCase().includes(search.toLowerCase());

    const matchFilter = filter === "all" || course.status === filter;

    return matchSearch && matchFilter;
  });

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const dividerClass = isDark ? "border-slate-700" : "border-slate-100";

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
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-md shrink-0 transition-colors duration-300 ${
                  isDark
                    ? "bg-slate-800 text-blue-400 border border-slate-700"
                    : "bg-white text-blue-600"
                }`}
              >
                <GraduationCap size={32} className="sm:w-9 sm:h-9" />
              </div>

              <div>
                <p
                  className={`text-xs sm:text-sm font-medium mb-1 transition-colors duration-300 ${
                    isDark ? "text-blue-300" : "text-blue-100"
                  }`}
                >
                  Learning & Skill Acceleration
                </p>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  My Courses
                </h1>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-xs transition-colors duration-300 ${
                      isDark
                        ? "bg-slate-800/80 text-slate-300 border border-slate-700"
                        : "bg-white/15 text-white border border-white/20"
                    }`}
                  >
                    Track your curriculum progress and certifications
                  </span>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md transition-colors duration-300 ${
                      isDark
                        ? "bg-blue-500/20 text-blue-300 border border-blue-400/30"
                        : "bg-white/20 text-white border border-white/30"
                    }`}
                  >
                    {courses.length} Available Programs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= CONTROLS & SEARCH BAR ================= */}
      <div
        className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 ${cardClass}`}
      >
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            { id: "all", label: "All Courses" },
            { id: "enrolled", label: "Enrolled" },
            { id: "completed", label: "Completed" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap active:scale-95 ${
                filter === tab.id
                  ? "bg-blue-600 text-white shadow-xs"
                  : isDark
                    ? "bg-slate-700/60 text-slate-300 hover:bg-slate-700 border border-slate-700"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-9.5 pr-3.5 py-2 rounded-xl text-xs outline-none transition ${
              isDark
                ? "bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                : "bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            }`}
          />
        </div>
      </div>

      {/* ================= SECTION TITLE ================= */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
            Enrolled Programs
          </h2>
          <p className={`text-xs mt-0.5 ${subtextClass}`}>
            Explore your registered courses and continue your learning modules.
          </p>
        </div>

        {filter !== "all" && (
          <button
            onClick={() => setFilter("all")}
            className="text-xs font-semibold text-blue-500 hover:text-blue-600 transition"
          >
            Clear Filter
          </button>
        )}
      </div>

      {/* ================= COURSES GRID ================= */}
      {filteredCourses.length === 0 ? (
        <div
          className={`rounded-3xl border p-12 text-center flex flex-col items-center justify-center gap-2 ${cardClass}`}
        >
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-1 border ${
              isDark
                ? "bg-slate-700/60 text-slate-400 border-slate-700"
                : "bg-blue-50 text-blue-500 border-blue-100"
            }`}
          >
            <BookOpen size={28} />
          </div>
          <h3 className={`text-base font-bold ${headingClass}`}>
            No courses found
          </h3>
          <p className={`text-xs max-w-sm ${subtextClass}`}>
            You don't have any courses matching your search query or selected
            status filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              onClick={() => setSelectedCourse(course)}
              className={`rounded-3xl border p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between cursor-pointer ${cardClass}`}
            >
              <div>
                <div className="flex justify-between items-start mb-5">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                      course.status === "completed"
                        ? isDark
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
                          : "bg-emerald-50 text-emerald-600 border-emerald-100"
                        : course.status === "enrolled"
                          ? isDark
                            ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
                            : "bg-blue-50 text-blue-600 border-blue-100"
                          : isDark
                            ? "bg-violet-500/15 text-violet-400 border-violet-500/20"
                            : "bg-violet-50 text-violet-600 border-violet-100"
                    }`}
                  >
                    <BookOpen size={22} />
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                      course.status === "completed"
                        ? isDark
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : course.status === "enrolled"
                          ? isDark
                            ? "bg-blue-500/20 text-blue-300 border-blue-400/30"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                          : isDark
                            ? "bg-slate-700 text-slate-400 border-slate-600"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {course.status
                      ? course.status.replace("_", " ")
                      : "Not Enrolled"}
                  </span>
                </div>

                <h3 className={`text-base font-bold mb-2 ${headingClass}`}>
                  {course.title}
                </h3>

                <p className={`text-xs mb-5 line-clamp-2 leading-relaxed ${subtextClass}`}>
                  {course.description}
                </p>
              </div>

              <div>
                <div
                  className={`flex items-center gap-3 text-xs pt-4 border-t ${dividerClass}`}
                >
                  <div
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                      isDark
                        ? "bg-slate-700/50 border-slate-700 text-slate-300"
                        : "bg-slate-50 border-slate-100 text-slate-600"
                    }`}
                  >
                    <Tag size={13} className="text-blue-500" />
                    <span className="truncate max-w-28">{course.category}</span>
                  </div>

                  <div
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                      isDark
                        ? "bg-slate-700/50 border-slate-700 text-slate-300"
                        : "bg-slate-50 border-slate-100 text-slate-600"
                    }`}
                  >
                    <Clock size={13} className="text-indigo-400" />
                    <span>{course.duration}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className={`w-full mt-4 py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-xs ${
                    course.status === "enrolled"
                      ? "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20"
                      : course.status === "completed"
                        ? isDark
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                        : isDark
                          ? "bg-slate-700 text-slate-200 border border-slate-600 hover:bg-slate-600"
                          : "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200"
                  }`}
                >
                  <span>
                    {course.status === "enrolled"
                      ? "Continue Learning"
                      : "View Course"}
                  </span>
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= MODAL DETAILS ================= */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className={`w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border ${
              isDark
                ? "bg-slate-800 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-800"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Banner */}
            <div
              className={`p-6 text-white ${
                selectedCourse.status === "completed"
                  ? "bg-linear-to-br from-emerald-600 to-teal-700"
                  : selectedCourse.status === "enrolled"
                    ? "bg-linear-to-br from-blue-600 to-indigo-700"
                    : "bg-linear-to-br from-indigo-600 to-purple-700"
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="w-13 h-13 rounded-2xl flex items-center justify-center bg-white/20 backdrop-blur-md">
                  {selectedCourse.status === "completed" ? (
                    <CheckCircle2 size={28} className="text-white" />
                  ) : selectedCourse.status === "enrolled" ? (
                    <PlayCircle size={28} className="text-white" />
                  ) : (
                    <BookOpen size={28} className="text-white" />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5">
                <p className="text-xs text-white/80 font-medium">
                  {selectedCourse.category}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold mt-1 tracking-tight">
                  {selectedCourse.title}
                </h2>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <p className={`text-xs sm:text-sm leading-relaxed ${subtextClass}`}>
                {selectedCourse.description}
              </p>

              {/* Course Info Pills */}
              <div className="flex gap-3 mt-5">
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border ${
                    isDark
                      ? "bg-slate-700/50 border-slate-700 text-slate-300"
                      : "bg-slate-50 border-slate-100 text-slate-600"
                  }`}
                >
                  <Tag size={14} className="text-blue-500" />
                  {selectedCourse.category}
                </div>

                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border ${
                    isDark
                      ? "bg-slate-700/50 border-slate-700 text-slate-300"
                      : "bg-slate-50 border-slate-100 text-slate-600"
                  }`}
                >
                  <Clock size={14} className="text-indigo-400" />
                  {selectedCourse.duration}
                </div>
              </div>

              {/* Enrolled Progress */}
              {selectedCourse.status === "enrolled" && (
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-2 text-xs">
                    <span className={`font-semibold ${headingClass}`}>
                      Your Progress
                    </span>
                    <span className="font-bold text-blue-500">
                      {selectedCourse.progress ?? 0}%
                    </span>
                  </div>

                  <div
                    className={`w-full h-2.5 rounded-full overflow-hidden ${
                      isDark ? "bg-slate-700" : "bg-slate-100"
                    }`}
                  >
                    <div
                      className="h-full bg-linear-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                      style={{ width: `${selectedCourse.progress ?? 0}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Completed Status Card */}
              {selectedCourse.status === "completed" && (
                <div
                  className={`mt-6 p-4 rounded-2xl border flex items-center gap-3 ${
                    isDark
                      ? "bg-emerald-950/40 border-emerald-900/60 text-emerald-300"
                      : "bg-emerald-50 border-emerald-100 text-emerald-800"
                  }`}
                >
                  <CheckCircle2 size={24} className="text-emerald-500 shrink-0" />
                  <div>
                    <p className="font-bold text-xs sm:text-sm">
                      Course Completed (100%)
                    </p>
                    <p className="text-xs opacity-90 mt-0.5">
                      You have met all requirements and earned your completion
                      certificate.
                    </p>
                  </div>
                </div>
              )}

              {/* Not Enrolled Notice */}
              {!selectedCourse.status && (
                <div
                  className={`mt-6 p-4 rounded-2xl border flex items-center gap-3 ${
                    isDark
                      ? "bg-slate-700/40 border-slate-700 text-slate-300"
                      : "bg-slate-50 border-slate-100 text-slate-600"
                  }`}
                >
                  <BookOpen size={20} className="text-blue-500 shrink-0" />
                  <p className="text-xs leading-relaxed">
                    Enroll now to gain instant access to interactive modules and
                    evaluations.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-7">
                {selectedCourse.status === "completed" ? (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        navigate(`/student/courses/${selectedCourse.id}/learn`);
                        setSelectedCourse(null);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition text-xs sm:text-sm shadow-sm cursor-pointer"
                    >
                      <BookOpen size={16} />
                      View Modules
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowCertificate(true)}
                      className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition text-xs sm:text-sm shadow-sm cursor-pointer"
                    >
                      <Trophy size={16} />
                      Certificate
                    </button>
                  </div>
                ) : selectedCourse.status === "enrolled" ? (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/student/courses/${selectedCourse.id}/learn`)
                    }
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition text-xs sm:text-sm shadow-sm cursor-pointer"
                  >
                    Continue Learning
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition text-xs sm:text-sm shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {enrolling ? "Enrolling..." : "Enroll Now"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= CERTIFICATE MODAL ================= */}
      {showCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            className={`w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden border ${
              isDark
                ? "bg-slate-800 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-800"
            }`}
          >
            <div className="p-6 sm:p-10">
              <div
                className={`border-4 rounded-2xl p-6 sm:p-8 text-center ${
                  isDark
                    ? "border-slate-700 bg-slate-900/60"
                    : "border-blue-100 bg-slate-50/50"
                }`}
              >
                <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">
                  QuantiFyd Placement Portal
                </p>

                <div className="my-5">
                  <Trophy size={48} className="mx-auto text-amber-500" />
                </div>

                <p className={`text-xs ${subtextClass}`}>
                  Certificate of Completion
                </p>

                <h2 className={`text-2xl sm:text-3xl font-bold mt-2 ${headingClass}`}>
                  Congratulations!
                </h2>

                <p className={`text-xs sm:text-sm mt-3 ${subtextClass}`}>
                  This certificate is awarded for successfully completing
                </p>

                <h3 className="text-xl sm:text-2xl font-extrabold text-blue-500 mt-2">
                  {selectedCourse?.title}
                </h3>

                <div className="w-20 h-1 bg-blue-600 mx-auto my-5 rounded-full" />

                <p className={`text-xs ${subtextClass}`}>Course Completion</p>
                <p className="text-2xl font-extrabold text-emerald-500 mt-1">
                  100%
                </p>

                <p className="text-[11px] text-slate-400 mt-5">
                  Certificate ID: QUANTIFY-CERT-001
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCertificate(false)}
                className={`w-full mt-6 py-3 rounded-xl font-semibold text-xs sm:text-sm transition cursor-pointer ${
                  isDark
                    ? "bg-slate-700 hover:bg-slate-600 text-slate-200"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                Close Certificate
              </button>
            </div>
          </div>
        </div>
      )}

      {learningCourse && (
        <CourseLearning
          course={learningCourse}
          onBack={() => setLearningCourse(null)}
        />
      )}
    </div>
  );
}
