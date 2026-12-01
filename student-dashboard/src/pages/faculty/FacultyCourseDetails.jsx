import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Users,
  Clock,
  GraduationCap,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function FacultyCourseDetails() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchCourseDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [courseResponse, studentsResponse] = await Promise.all([
          fetch(`http://localhost:5000/api/faculty/courses/${courseId}`, {
            headers,
            signal: controller.signal,
          }),
          fetch(
            `http://localhost:5000/api/faculty/courses/${courseId}/students`,
            {
              headers,
              signal: controller.signal,
            },
          ),
        ]);

        if (!courseResponse.ok || !studentsResponse.ok) {
          throw new Error("Unable to load course details.");
        }

        const courseData = await courseResponse.json();
        const studentsData = await studentsResponse.json();

        setCourse(courseData.course);
        setLessons(courseData.lessons || []);
        setStudents(studentsData.students || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Course details error:", err);
          setError("Couldn't load course details.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCourseDetails();

    return () => controller.abort();
  }, [courseId]);

  const cardStyle = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200";

  const headingStyle = isDark ? "text-white" : "text-slate-800";
  const mutedStyle = isDark ? "text-slate-400" : "text-slate-500";

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoaderCircle className="animate-spin text-sky-800" size={32} />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="p-6">
        <button
          onClick={() => navigate("/faculty/courses")}
          className="flex items-center gap-2 text-sky-800 font-medium mb-6"
        >
          <ArrowLeft size={18} />
          Back to Courses
        </button>

        <div className={`rounded-xl border p-8 text-center ${cardStyle}`}>
          <AlertCircle className="mx-auto text-red-500 mb-3" size={30} />
          <p className={headingStyle}>{error || "Course not found."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 md:p-7 space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate("/faculty/courses")}
        className={`flex items-center gap-2 text-sm font-medium transition ${
          isDark
            ? "text-slate-300 hover:text-white"
            : "text-slate-600 hover:text-sky-800"
        }`}
      >
        <ArrowLeft size={18} />
        Back to Courses
      </button>

      {/* Course information */}
      <div className={`rounded-xl border p-6 ${cardStyle}`}>
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-semibold bg-sky-800/10 text-sky-800 px-3 py-1 rounded-full mb-3">
              {course.category || "General"}
            </span>

            <h1 className={`text-2xl font-semibold ${headingStyle}`}>
              {course.title}
            </h1>

            <p className={`text-sm mt-2 max-w-2xl ${mutedStyle}`}>
              {course.description || "No course description available."}
            </p>
          </div>

          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              isDark ? "bg-sky-800/30" : "bg-sky-50"
            }`}
          >
            <BookOpen size={24} className="text-sky-800" />
          </div>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6 pt-5 border-t ${
            isDark ? "border-slate-700" : "border-slate-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <Clock className="text-sky-800" size={20} />
            <div>
              <p className={`text-xs ${mutedStyle}`}>Duration</p>
              <p className={`text-sm font-semibold ${headingStyle}`}>
                {course.duration || "Not specified"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <BookOpen className="text-sky-800" size={20} />
            <div>
              <p className={`text-xs ${mutedStyle}`}>Total Lessons</p>
              <p className={`text-sm font-semibold ${headingStyle}`}>
                {lessons.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Users className="text-sky-800" size={20} />
            <div>
              <p className={`text-xs ${mutedStyle}`}>Enrolled Students</p>
              <p className={`text-sm font-semibold ${headingStyle}`}>
                {students.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons */}
      <div className={`rounded-xl border p-6 ${cardStyle}`}>
        <div className="flex items-center gap-3 mb-5">
          <BookOpen className="text-sky-800" size={21} />
          <div>
            <h2 className={`font-semibold ${headingStyle}`}>Course Lessons</h2>
            <p className={`text-xs mt-1 ${mutedStyle}`}>
              Lessons included in this course
            </p>
          </div>
        </div>

        {lessons.length === 0 ? (
          <p className={`text-sm py-6 text-center ${mutedStyle}`}>
            No lessons added to this course yet.
          </p>
        ) : (
          <div className="space-y-3">
            {lessons.map((lesson, index) => (
              <div
                key={lesson.id}
                className={`flex items-center gap-4 p-4 rounded-lg border ${
                  isDark
                    ? "border-slate-700 bg-slate-900/40"
                    : "border-slate-100 bg-slate-50"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-semibold ${
                    isDark
                      ? "bg-sky-800/30 text-sky-300"
                      : "bg-sky-100 text-sky-800"
                  }`}
                >
                  {index + 1}
                </div>

                <div className="min-w-0">
                  <p className={`text-sm font-semibold ${headingStyle}`}>
                    {lesson.title}
                  </p>
                  {lesson.description && (
                    <p className={`text-xs mt-1 ${mutedStyle}`}>
                      {lesson.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Enrolled students */}
      <div className={`rounded-xl border p-6 ${cardStyle}`}>
        <div className="flex items-center gap-3 mb-5">
          <GraduationCap className="text-sky-800" size={22} />
          <div>
            <h2 className={`font-semibold ${headingStyle}`}>
              Enrolled Students
            </h2>
            <p className={`text-xs mt-1 ${mutedStyle}`}>
              Students currently enrolled in this course
            </p>
          </div>
        </div>

        {students.length === 0 ? (
          <p className={`text-sm py-6 text-center ${mutedStyle}`}>
            No students enrolled in this course yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr
                  className={`text-xs border-b ${
                    isDark
                      ? "text-slate-400 border-slate-700"
                      : "text-slate-500 border-slate-200"
                  }`}
                >
                  <th className="py-3 px-3 font-medium">Student</th>
                  <th className="py-3 px-3 font-medium">Email</th>
                  <th className="py-3 px-3 font-medium">Progress</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => {
                  const progress = Math.min(
                    100,
                    Math.max(0, Number(student.progress) || 0),
                  );

                  return (
                    <tr
                      key={student.id}
                      className={`border-b last:border-0 ${
                        isDark ? "border-slate-700" : "border-slate-100"
                      }`}
                    >
                      <td
                        className={`py-4 px-3 text-sm font-medium ${headingStyle}`}
                      >
                        {student.name}
                      </td>

                      <td className={`py-4 px-3 text-sm ${mutedStyle}`}>
                        {student.email}
                      </td>

                      <td className="py-4 px-3 min-w-36">
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-2 w-20 rounded-full overflow-hidden ${
                              isDark ? "bg-slate-700" : "bg-slate-200"
                            }`}
                          >
                            <div
                              className="h-full bg-sky-800 rounded-full"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className={`text-xs ${mutedStyle}`}>
                            {progress}%
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-3">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            student.status === "completed"
                              ? "text-green-500"
                              : isDark
                                ? "text-sky-300"
                                : "text-sky-800"
                          }`}
                        >
                          {student.status === "completed" && (
                            <CheckCircle2 size={14} />
                          )}
                          {student.status || "Enrolled"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
