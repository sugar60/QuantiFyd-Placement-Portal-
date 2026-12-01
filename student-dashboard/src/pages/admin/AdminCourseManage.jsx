import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BookOpen, Pencil, Trash2 } from "lucide-react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function AdminCourseManage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState(null);

  const [lessonData, setLessonData] = useState({
    title: "",
    duration: "",
    content: "",
    lesson_order: "",
  });

  // Theme styles
  const headingClass = isDark ? "text-white" : "text-slate-800";

  const descriptionClass = isDark ? "text-slate-400" : "text-slate-400";

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200";

  const labelClass = isDark ? "text-slate-300" : "text-slate-600";

  const inputClass = isDark
    ? "bg-slate-900 border-slate-600 text-slate-100 placeholder:text-slate-500 focus:ring-blue-500/20 focus:border-blue-500"
    : "bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:ring-blue-100";

  const lessonCardClass = isDark
    ? "border-slate-700 hover:bg-slate-700/40"
    : "border-slate-100 hover:bg-slate-50";

  const iconButtonClass = isDark ? "hover:bg-slate-700" : "hover:bg-blue-50";

  const dividerClass = isDark ? "border-slate-700" : "border-slate-100";

  const handleLessonChange = (e) => {
    setLessonData({
      ...lessonData,
      [e.target.name]: e.target.value,
    });
  };

  const resetLessonForm = () => {
    setLessonData({
      title: "",
      duration: "",
      content: "",
      lesson_order: "",
    });

    setEditingLessonId(null);
    setShowLessonForm(false);
  };

  const handleLessonSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const url = editingLessonId
        ? `http://localhost:5000/api/admin/courses/${courseId}/lessons/${editingLessonId}`
        : `http://localhost:5000/api/admin/courses/${courseId}/lessons`;

      const response = await fetch(url, {
        method: editingLessonId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(lessonData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (editingLessonId
              ? "Failed to update lesson"
              : "Failed to add lesson"),
        );
      }

      if (editingLessonId) {
        setLessons((prev) =>
          prev.map((lesson) =>
            lesson.id === editingLessonId
              ? {
                  ...lesson,
                  ...lessonData,
                }
              : lesson,
          ),
        );
      } else {
        const newLesson = {
          id: data.lessonId,
          course_id: courseId,
          ...lessonData,
        };

        setLessons((prev) => [...prev, newLesson]);
      }

      resetLessonForm();
    } catch (error) {
      console.log("Lesson save error:", error);
    }
  };

  const handleLessonEdit = (lesson) => {
    setEditingLessonId(lesson.id);

    setLessonData({
      title: lesson.title,
      duration: lesson.duration,
      content: lesson.content,
      lesson_order: lesson.lesson_order,
    });

    setShowLessonForm(true);
  };

  const handleLessonDelete = async (lessonId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this lesson?",
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/courses/${courseId}/lessons/${lessonId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete lesson");
      }

      setLessons((prev) => prev.filter((lesson) => lesson.id !== lessonId));
    } catch (error) {
      console.log("Delete lesson error:", error);
    }
  };

  const handleCourseDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this course?",
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/courses/${courseId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete course");
      }

      navigate("/admin/courses");
    } catch (error) {
      console.log("Delete course error:", error);
    }
  };

  useEffect(() => {
    const getCourse = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `http://localhost:5000/api/admin/courses/${courseId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch course");
        }

        setCourse(data.course);
        setLessons(data.lessons || []);
      } catch (error) {
        console.log("Course error:", error);
      } finally {
        setLoading(false);
      }
    };

    getCourse();
  }, [courseId]);

  if (loading) {
    return (
      <p className={isDark ? "text-slate-400" : "text-slate-500"}>
        Loading course...
      </p>
    );
  }

  if (!course) {
    return <p className="text-red-500">Course not found.</p>;
  }

  return (
    <div className="space-y-6">
      <BackButton to="/admin/courses" />

      {/* Header */}
      <div>
        <h1 className={`text-2xl font-bold ${headingClass}`}>Manage Course</h1>

        <p className={`text-sm ${descriptionClass} mt-1`}>
          Manage course information and lessons.
        </p>
      </div>

      {/* Course Information */}
      <div className={`${cardClass} rounded-2xl border shadow-sm p-6`}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 w-full">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <BookOpen className="text-blue-500" size={22} />
            </div>

            <div className="min-w-0">
              <h2 className={`text-xl font-semibold ${headingClass}`}>
                {course.title}
              </h2>

              <p
                className={`text-sm ${isDark ? "text-slate-300" : "text-slate-500"} mt-2`}
              >
                {course.description}
              </p>

              <div className="flex flex-wrap gap-3 mt-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    isDark
                      ? "bg-blue-500/15 text-blue-400"
                      : "bg-blue-50 text-blue-600"
                  }`}
                >
                  {course.category}
                </span>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    isDark
                      ? "bg-slate-700 text-slate-300"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {course.duration}
                </span>
              </div>
            </div>
          </div>

          {/* Course Actions */}
          <div className="flex items-center gap-2 self-end sm:self-start shrink-0">
            <button
              onClick={() => navigate(`/admin/courses/${course.id}/edit`)}
              className={`w-9 h-9 rounded-lg flex items-center justify-center text-blue-500 ${iconButtonClass} transition`}
              title="Edit course"
            >
              <Pencil size={17} />
            </button>

            <button
              onClick={handleCourseDelete}
              className={`w-9 h-9 rounded-lg flex items-center justify-center text-red-500 ${
                isDark ? "hover:bg-red-500/10" : "hover:bg-red-50"
              } transition`}
              title="Delete course"
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Lessons */}
      <div className={`${cardClass} rounded-2xl border shadow-sm p-4 sm:p-6`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className={`text-lg font-semibold ${headingClass}`}>Lessons</h2>

            <p className={`text-sm ${descriptionClass} mt-1`}>
              {lessons.length} lessons in this course
            </p>
          </div>

          <button
            onClick={() => {
              if (showLessonForm) {
                resetLessonForm();
              } else {
                setShowLessonForm(true);
              }
            }}
            className="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition"
          >
            {showLessonForm ? "Close Form" : "+ Add Lesson"}
          </button>
        </div>

        {/* Add/Edit Lesson Form */}
        {showLessonForm && (
          <div
            className={`mb-6 p-4 sm:p-5 rounded-xl border ${
              isDark
                ? "border-slate-700 bg-slate-900/60"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h3 className={`font-semibold ${headingClass}`}>
                  {editingLessonId ? "Edit Lesson" : "Add New Lesson"}
                </h3>

                <p className={`text-xs ${descriptionClass} mt-1`}>
                  {editingLessonId
                    ? "Update the lesson information."
                    : "Add a lesson to this course."}
                </p>
              </div>

              <button
                type="button"
                onClick={resetLessonForm}
                className={`text-sm ${
                  isDark
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleLessonSubmit} className="space-y-4">
              {/* Lesson Title */}
              <div>
                <label
                  htmlFor="lesson-title"
                  className={`block text-sm font-medium ${labelClass} mb-2`}
                >
                  Lesson Title
                </label>

                <input
                  id="lesson-title"
                  type="text"
                  name="title"
                  value={lessonData.title}
                  onChange={handleLessonChange}
                  placeholder="e.g. Introduction to React"
                  className={`w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-4 transition ${inputClass}`}
                  required
                />
              </div>

              {/* Duration and Order */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="lesson-duration"
                    className={`block text-sm font-medium ${labelClass} mb-2`}
                  >
                    Duration
                  </label>

                  <input
                    id="lesson-duration"
                    type="text"
                    name="duration"
                    value={lessonData.duration}
                    onChange={handleLessonChange}
                    placeholder="e.g. 20 min"
                    className={`w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-4 transition ${inputClass}`}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="lesson-order"
                    className={`block text-sm font-medium ${labelClass} mb-2`}
                  >
                    Lesson Order
                  </label>

                  <input
                    id="lesson-order"
                    type="number"
                    name="lesson_order"
                    value={lessonData.lesson_order}
                    onChange={handleLessonChange}
                    placeholder="e.g. 1"
                    min="1"
                    className={`w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-4 transition ${inputClass}`}
                    required
                  />
                </div>
              </div>

              {/* Content */}
              <div>
                <label
                  htmlFor="lesson-content"
                  className={`block text-sm font-medium ${labelClass} mb-2`}
                >
                  Content
                </label>

                <textarea
                  id="lesson-content"
                  name="content"
                  value={lessonData.content}
                  onChange={handleLessonChange}
                  placeholder="Enter lesson content..."
                  rows={6}
                  className={`w-full border rounded-xl px-4 py-3 text-sm outline-none resize-none focus:ring-4 transition ${inputClass}`}
                  required
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition"
                >
                  {editingLessonId ? "Save Changes" : "Add Lesson"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Lesson List */}
        {lessons.length === 0 ? (
          <div
            className={`text-center py-10 border border-dashed rounded-xl ${
              isDark ? "border-slate-700" : "border-slate-200"
            }`}
          >
            <BookOpen
              size={28}
              className={`mx-auto mb-3 ${
                isDark ? "text-slate-500" : "text-slate-300"
              }`}
            />

            <p className={`font-medium ${headingClass}`}>No lessons yet</p>

            <p className={`text-sm ${descriptionClass} mt-1`}>
              Add your first lesson to this course.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {lessons.map((lesson) => (
              <div
                key={lesson.id}
                className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border transition ${lessonCardClass}`}
              >
                <div className="w-9 h-9 shrink-0 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center text-sm font-semibold">
                  {lesson.lesson_order}
                </div>

                <div className="flex-1 min-w-0">
                  <p className={`font-medium truncate ${headingClass}`}>
                    {lesson.title}
                  </p>

                  <p className={`text-xs ${descriptionClass} mt-1`}>
                    {lesson.duration}
                  </p>
                </div>

                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  <button
                    onClick={() => handleLessonEdit(lesson)}
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-blue-500 ${iconButtonClass} transition`}
                    title="Edit lesson"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => handleLessonDelete(lesson.id)}
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-red-500 ${
                      isDark ? "hover:bg-red-500/10" : "hover:bg-red-50"
                    } transition`}
                    title="Delete lesson"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
