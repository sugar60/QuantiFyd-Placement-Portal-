import { useEffect, useState } from "react";
import {
  Plus,
  BookOpen,
  Search,
  Clock,
  Users,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function AdminCourses() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [courses, setCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getCourses = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/admin/courses",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch courses");
        }

        setCourses(data.courses || []);
      } catch (error) {
        console.log("Courses error:", error);
      } finally {
        setLoading(false);
      }
    };

    getCourses();
  }, []);

  const filteredCourses = courses.filter((course) => {
    const titleMatch = course.title
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());

    const categoryMatch = course.category
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());

    return titleMatch || categoryMatch;
  });

  // Theme classes
  const pageTitleClass = isDark ? "text-white" : "text-slate-800";

  const descriptionClass = isDark ? "text-slate-400" : "text-slate-400";

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200";

  const inputClass = isDark
    ? "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 hover:bg-slate-900 focus:border-blue-500"
    : "bg-slate-50 hover:bg-slate-100/80 border-slate-200 text-slate-800";

  const mutedTextClass = isDark ? "text-slate-400" : "text-slate-500";

  const secondaryTextClass = isDark ? "text-slate-300" : "text-slate-600";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";

  const tableHeaderClass = isDark
    ? "bg-slate-900/70 border-slate-700"
    : "bg-slate-50 border-slate-200";

  const tableRowClass = isDark
    ? "divide-slate-700 hover:bg-slate-700/40"
    : "divide-slate-100 hover:bg-slate-50/80";

  const dividerClass = isDark ? "border-slate-700" : "border-slate-100";

  const badgeClass = isDark
    ? "bg-blue-500/15 text-blue-400"
    : "bg-blue-50 text-blue-600";

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div
              className={`h-7 w-36 rounded-lg animate-pulse ${
                isDark ? "bg-slate-700" : "bg-slate-200"
              }`}
            />
            <div
              className={`h-4 w-64 rounded-lg animate-pulse ${
                isDark ? "bg-slate-800" : "bg-slate-100"
              }`}
            />
          </div>

          <div
            className={`h-10 w-32 rounded-xl animate-pulse ${
              isDark ? "bg-slate-700" : "bg-slate-200"
            }`}
          />
        </div>

        <div className={`${cardClass} rounded-2xl border p-6 space-y-4`}>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-16 rounded-xl animate-pulse ${
                isDark ? "bg-slate-700/70" : "bg-slate-100"
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackButton to="/admin" />

      {/* Header and Add Course */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold ${pageTitleClass}`}>
            Courses
          </h1>

          <p className={`text-xs sm:text-sm ${descriptionClass} mt-1`}>
            Manage courses available on the QuantiFyd portal.
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/courses/create")}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 active:scale-[0.98] transition shadow-sm w-full sm:w-auto"
        >
          <Plus size={18} />
          <span>Add Course</span>
        </button>
      </div>

      {/* Search and Filter Bar */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${cardClass} p-3 sm:p-4 rounded-2xl border shadow-sm`}
      >
        <div className="relative flex-1">
          <Search
            size={18}
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedTextClass}`}
          />

          <input
            type="text"
            placeholder="Search by course title or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 border rounded-xl text-sm outline-none transition ${inputClass}`}
          />
        </div>

        <div className={`text-xs font-medium ${mutedTextClass} px-1`}>
          Showing{" "}
          <span
            className={`font-semibold ${
              isDark ? "text-slate-200" : "text-slate-700"
            }`}
          >
            {filteredCourses.length}
          </span>{" "}
          of {courses.length} courses
        </div>
      </div>

      {/* Courses Content */}
      {filteredCourses.length === 0 ? (
        <div
          className={`${cardClass} rounded-2xl border p-8 sm:p-12 text-center space-y-3`}
        >
          <div
            className={`w-12 h-12 rounded-2xl ${badgeClass} flex items-center justify-center mx-auto`}
          >
            <BookOpen size={24} />
          </div>

          <h3 className={`text-base font-semibold ${headingClass}`}>
            {searchQuery ? "No matching courses found" : "No courses available"}
          </h3>

          <p
            className={`text-xs sm:text-sm ${descriptionClass} max-w-sm mx-auto`}
          >
            {searchQuery
              ? "Try adjusting your search terms to find what you're looking for."
              : "Get started by creating your first course in the portal."}
          </p>

          {!searchQuery && (
            <button
              onClick={() => navigate("/admin/courses/create")}
              className="mt-2 inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition"
            >
              <Plus size={16} />
              Add First Course
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Course Cards */}
          <div className="grid grid-cols-1 gap-3.5 md:hidden">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className={`${cardClass} rounded-2xl border p-4 shadow-sm transition space-y-3 ${
                  isDark ? "hover:border-slate-600" : "hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium inline-block ${badgeClass}`}
                  >
                    {course.category || "General"}
                  </span>

                  <button
                    onClick={() => navigate(`/admin/courses/${course.id}`)}
                    className={`text-xs font-semibold inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg transition cursor-pointer ${
                      isDark
                        ? "text-blue-400 bg-blue-500/10 hover:bg-blue-500/20"
                        : "text-blue-600 bg-blue-50/50 hover:bg-blue-50"
                    }`}
                  >
                    Manage
                    <ChevronRight size={14} />
                  </button>
                </div>

                <div>
                  <h3
                    className={`font-semibold text-sm leading-snug ${headingClass}`}
                  >
                    {course.title}
                  </h3>

                  {course.description && (
                    <p
                      className={`text-xs ${descriptionClass} mt-1 line-clamp-2`}
                    >
                      {course.description}
                    </p>
                  )}
                </div>

                <div
                  className={`pt-2 border-t ${dividerClass} flex items-center justify-between text-xs ${mutedTextClass}`}
                >
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} className={descriptionClass} />
                    <span>{course.duration || "N/A"}</span>
                  </div>

                  <div
                    className={`flex items-center gap-1.5 font-medium ${secondaryTextClass}`}
                  >
                    <Users size={14} className={descriptionClass} />
                    <span>{course.enrolled_students || 0} students</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet and Desktop Table */}
          <div
            className={`hidden md:block ${cardClass} rounded-2xl border shadow-sm overflow-hidden`}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className={`${tableHeaderClass} border-b`}>
                  <tr>
                    <th className="px-4 lg:px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Course
                    </th>

                    <th className="px-4 lg:px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Category
                    </th>

                    <th className="px-4 lg:px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Duration
                    </th>

                    <th className="px-4 lg:px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Students
                    </th>

                    <th className="px-4 lg:px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className={`divide-y ${tableRowClass}`}>
                  {filteredCourses.map((course) => (
                    <tr
                      key={course.id}
                      className={`transition group ${
                        isDark
                          ? "hover:bg-slate-700/40"
                          : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className="px-4 lg:px-6 py-4 max-w-xs lg:max-w-md">
                        <div>
                          <p
                            className={`font-medium text-sm transition-colors group-hover:text-blue-500 ${headingClass}`}
                          >
                            {course.title}
                          </p>

                          <p
                            className={`text-xs mt-1 truncate ${descriptionClass}`}
                            title={course.description}
                          >
                            {course.description}
                          </p>
                        </div>
                      </td>

                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${badgeClass}`}
                        >
                          {course.category || "General"}
                        </span>
                      </td>

                      <td
                        className={`px-4 lg:px-6 py-4 text-sm whitespace-nowrap ${mutedTextClass}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Clock size={14} className={descriptionClass} />
                          <span>{course.duration || "N/A"}</span>
                        </div>
                      </td>

                      <td
                        className={`px-4 lg:px-6 py-4 text-sm font-medium whitespace-nowrap ${secondaryTextClass}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Users size={14} className={descriptionClass} />
                          <span>{course.enrolled_students || 0}</span>
                        </div>
                      </td>

                      <td className="px-4 lg:px-6 py-4 text-right whitespace-nowrap">
                        <button
                          onClick={() =>
                            navigate(`/admin/courses/${course.id}`)
                          }
                          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-500 font-medium hover:underline"
                        >
                          <span>Manage</span>
                          <ChevronRight size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
