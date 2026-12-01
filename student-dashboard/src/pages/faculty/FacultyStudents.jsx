import { useEffect, useState, Fragment } from "react";
import {
  Users,
  Search,
  Mail,
  Calendar,
  Award,
  ChevronDown,
  BookOpen,
  GraduationCap,
  UserRound,
  Hash,
  Activity,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "../../context/ThemeContext";

export default function FacultyStudents() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedStudent, setExpandedStudent] = useState(null);

  // Fetch students
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch("http://localhost:5000/api/faculty/students", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch students");
        }

        setStudents(data.students || []);
      } catch (err) {
        console.error("Fetch students error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  // Theme classes
  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";

  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";

  const expandedBg = isDark ? "bg-slate-900/60" : "bg-slate-50/80";

  // Search students
  const filtered = students.filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase()),
  );

  // Toggle student dropdown
  const toggleStudent = (studentId) => {
    setExpandedStudent((current) => (current === studentId ? null : studentId));
  };

  // Format registration date
  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${textHead}`}>
            Student Directory
          </h1>

          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            View enrolled students, academic progress, and assessment standing.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search
            size={18}
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
          />

          <input
            type="text"
            placeholder="Search student..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setExpandedStudent(null);
            }}
            className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border outline-none transition ${
              isDark
                ? "bg-slate-800 border-slate-700 text-slate-100 focus:border-sky-500"
                : "bg-white border-slate-200 text-slate-800 focus:border-emerald-600"
            }`}
          />
        </div>
      </div>

      {/* Students Table */}
      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        {loading ? (
          <div className="text-center py-16">
            <p className={`text-sm ${textSub}`}>Loading student records...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users size={36} className="mx-auto mb-2 text-slate-400" />

            <p className={`text-sm font-medium ${textHead}`}>
              No students found
            </p>

            <p className={`text-xs mt-1 ${textSub}`}>
              Try matching another name or email keyword.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className={`text-xs uppercase font-semibold border-b ${
                  isDark
                    ? "bg-slate-900/70 border-slate-700 text-slate-300"
                    : "bg-slate-50 border-slate-100 text-slate-600"
                }`}
              >
                <tr>
                  <th className="py-4 px-5">Student</th>
                  <th className="py-4 px-5">Email</th>
                  <th className="py-4 px-5">Courses</th>
                  <th className="py-4 px-5">Avg Assessment</th>
                  <th className="py-4 px-5">Enrolled Date</th>
                  <th className="py-4 px-5 text-center">Details</th>
                </tr>
              </thead>

              <tbody
                className={`divide-y ${
                  isDark ? "divide-slate-700" : "divide-slate-100"
                }`}
              >
                {filtered.map((s) => {
                  const isExpanded = expandedStudent === s.id;

                  return (
                    <Fragment key={s.id}>
                      {/* Student Row */}
                      <tr
                        key={s.id}
                        onClick={() => toggleStudent(s.id)}
                        className={`cursor-pointer transition-colors ${
                          isExpanded
                            ? isDark
                              ? "bg-slate-700/50"
                              : "bg-emerald-50/60"
                            : isDark
                              ? "hover:bg-slate-700/40"
                              : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                                isDark
                                  ? "bg-slate-700 text-emerald-400"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {s.name?.charAt(0).toUpperCase() || "S"}
                            </div>

                            <span className={`font-semibold ${textHead}`}>
                              {s.name}
                            </span>
                          </div>
                        </td>

                        <td className={`py-4 px-5 ${textSub}`}>
                          <div className="flex items-center gap-2">
                            <Mail size={15} className="shrink-0" />
                            <span>{s.email}</span>
                          </div>
                        </td>

                        <td className="py-4 px-5">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            {s.enrolledCourses || 0} enrolled
                          </span>
                        </td>

                        <td className="py-4 px-5">
                          <div className="flex items-center gap-1.5 font-semibold text-sky-600 dark:text-sky-400">
                            <Award size={15} />
                            <span>{s.avgScore || 0}%</span>
                          </div>
                        </td>

                        <td className={`py-4 px-5 text-xs ${textSub}`}>
                          <div className="flex items-center gap-1.5">
                            <Calendar size={14} />
                            <span>{formatDate(s.created_at)}</span>
                          </div>
                        </td>

                        <td className="py-4 px-5 text-center">
                          <ChevronDown
                            size={18}
                            className={`inline-block transition-transform duration-300 ${
                              isExpanded ? "rotate-180" : ""
                            } ${textSub}`}
                          />
                        </td>
                      </tr>

                      {/* Expandable Student Details */}
                      <tr key={`${s.id}-details`}>
                        <td colSpan="6" className="p-0 border-0">
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{
                                  height: 0,
                                  opacity: 0,
                                }}
                                animate={{
                                  height: "auto",
                                  opacity: 1,
                                }}
                                exit={{
                                  height: 0,
                                  opacity: 0,
                                }}
                                transition={{
                                  duration: 0.3,
                                  ease: "easeInOut",
                                }}
                                className="overflow-hidden"
                              >
                                <div className={`p-5 sm:p-6 ${expandedBg}`}>
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                                    <div>
                                      <h3
                                        className={`font-bold text-base ${textHead}`}
                                      >
                                        Student Overview
                                      </h3>

                                      <p className={`text-xs mt-1 ${textSub}`}>
                                        Academic information and performance
                                        summary.
                                      </p>
                                    </div>

                                    <span
                                      className={`text-xs px-3 py-1.5 rounded-full font-medium w-fit ${
                                        isDark
                                          ? "bg-emerald-500/10 text-emerald-400"
                                          : "bg-emerald-100 text-emerald-700"
                                      }`}
                                    >
                                      Registered Student
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {/* Student ID */}
                                    <div
                                      className={`rounded-xl border p-4 ${
                                        isDark
                                          ? "bg-slate-800 border-slate-700"
                                          : "bg-white border-slate-200"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2 mb-3">
                                        <Hash
                                          size={16}
                                          className="text-emerald-500"
                                        />
                                        <span className={`text-xs ${textSub}`}>
                                          Student ID
                                        </span>
                                      </div>

                                      <p
                                        className={`font-semibold ${textHead}`}
                                      >
                                        #{s.id}
                                      </p>
                                    </div>

                                    {/* Full Name */}
                                    <div
                                      className={`rounded-xl border p-4 ${
                                        isDark
                                          ? "bg-slate-800 border-slate-700"
                                          : "bg-white border-slate-200"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2 mb-3">
                                        <UserRound
                                          size={16}
                                          className="text-emerald-500"
                                        />
                                        <span className={`text-xs ${textSub}`}>
                                          Full Name
                                        </span>
                                      </div>

                                      <p
                                        className={`font-semibold ${textHead}`}
                                      >
                                        {s.name}
                                      </p>
                                    </div>

                                    {/* Email */}
                                    <div
                                      className={`rounded-xl border p-4 ${
                                        isDark
                                          ? "bg-slate-800 border-slate-700"
                                          : "bg-white border-slate-200"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2 mb-3">
                                        <Mail
                                          size={16}
                                          className="text-emerald-500"
                                        />
                                        <span className={`text-xs ${textSub}`}>
                                          Email Address
                                        </span>
                                      </div>

                                      <p
                                        className={`font-semibold text-sm break-all ${textHead}`}
                                      >
                                        {s.email}
                                      </p>
                                    </div>

                                    {/* Enrolled Courses */}
                                    <div
                                      className={`rounded-xl border p-4 ${
                                        isDark
                                          ? "bg-slate-800 border-slate-700"
                                          : "bg-white border-slate-200"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2 mb-3">
                                        <BookOpen
                                          size={16}
                                          className="text-blue-500"
                                        />
                                        <span className={`text-xs ${textSub}`}>
                                          Enrolled Courses
                                        </span>
                                      </div>

                                      <p
                                        className={`font-semibold text-xl ${textHead}`}
                                      >
                                        {s.enrolledCourses || 0}
                                      </p>
                                    </div>

                                    {/* Assessment Score */}
                                    <div
                                      className={`rounded-xl border p-4 ${
                                        isDark
                                          ? "bg-slate-800 border-slate-700"
                                          : "bg-white border-slate-200"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2 mb-3">
                                        <Award
                                          size={16}
                                          className="text-amber-500"
                                        />
                                        <span className={`text-xs ${textSub}`}>
                                          Average Assessment Score
                                        </span>
                                      </div>

                                      <p
                                        className={`font-semibold text-xl ${textHead}`}
                                      >
                                        {s.avgScore || 0}%
                                      </p>
                                    </div>

                                    {/* Registration Date */}
                                    <div
                                      className={`rounded-xl border p-4 ${
                                        isDark
                                          ? "bg-slate-800 border-slate-700"
                                          : "bg-white border-slate-200"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2 mb-3">
                                        <Calendar
                                          size={16}
                                          className="text-purple-500"
                                        />
                                        <span className={`text-xs ${textSub}`}>
                                          Registration Date
                                        </span>
                                      </div>

                                      <p
                                        className={`font-semibold ${textHead}`}
                                      >
                                        {formatDate(s.created_at)}
                                      </p>
                                    </div>
                                  </div>

                                  <div
                                    className={`mt-4 flex items-center gap-2 text-xs ${textSub}`}
                                  >
                                    <Activity size={15} />
                                    <span>
                                      This overview displays the student's
                                      currently available academic information.
                                    </span>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      {!loading && filtered.length > 0 && (
        <div className={`text-xs ${textSub}`}>
          Showing {filtered.length} of {students.length} students
        </div>
      )}
    </div>
  );
}
