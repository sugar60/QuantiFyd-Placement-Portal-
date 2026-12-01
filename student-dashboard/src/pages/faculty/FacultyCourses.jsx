import { useEffect, useState } from "react";
import { BookOpen, Users, Clock, Search, Layers } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useNavigate } from "react-router-dom";

export default function FacultyCourses() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/faculty/courses", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.courses) {
          setCourses(data.courses);
        }
      } catch (err) {
        console.error("Fetch courses error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";
  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";

  const filtered = courses.filter(
    (c) =>
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.category?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${textHead}`}>Course Modules</h1>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Oversee course contents, syllabus lessons, and student enrollment
            numbers.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={18}
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
          />
          <input
            type="text"
            placeholder="Search course title or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 text-sm rounded-xl border outline-none transition ${
              isDark
                ? "bg-slate-800 border-slate-700 text-slate-100 focus:border-sky-500"
                : "bg-white border-slate-200 text-slate-800 focus:border-slate-600"
            }`}
          />
        </div>
      </div>

      {loading ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <p className={`text-sm ${textSub}`}>Loading course modules...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <BookOpen size={36} className="mx-auto mb-2 text-slate-400" />
          <p className={`text-sm font-medium ${textHead}`}>No courses found</p>
          <p className={`text-xs mt-1 ${textSub}`}>
            No matching course curricula.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((course) => (
            <div
              key={course.id}
              onClick={() => navigate(`/faculty/courses/${course.id}`)}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all hover:shadow-md cursor-pointer ${cardBg}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      isDark
                        ? "bg-slate-750 text-sky-400 border border-slate-650"
                        : "bg-slate-100 text-slate-750 border border-slate-200"
                    }`}
                  >
                    {course.category || "General"}
                  </span>

                  <span
                    className={`flex items-center gap-1 text-xs ${textSub}`}
                  >
                    <Clock size={13} />
                    {course.duration || "4 Weeks"}
                  </span>
                </div>

                <h3 className={`text-base font-bold line-clamp-1 ${textHead}`}>
                  {course.title}
                </h3>

                <p
                  className={`text-xs mt-2 line-clamp-2 leading-relaxed ${textSub}`}
                >
                  {course.description || "No description provided."}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                  <Users size={15} />
                  {course.enrolledCount || 0} Students
                </span>

                <span className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400">
                  <Layers size={15} />
                  {course.lessonCount || 0} Lessons
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
