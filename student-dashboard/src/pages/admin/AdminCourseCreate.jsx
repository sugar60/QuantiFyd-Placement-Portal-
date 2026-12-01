import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function AdminCourseCreate() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const { theme } = useTheme();

  const isDark = theme === "dark";
  const isEditMode = Boolean(courseId);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    duration: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  useEffect(() => {
    if (!isEditMode) return;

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

        setFormData({
          title: data.course.title || "",
          description: data.course.description || "",
          category: data.course.category || "",
          duration: data.course.duration || "",
        });
      } catch (error) {
        console.log("Get course error:", error);
      }
    };

    getCourse();
  }, [courseId, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const url = isEditMode
        ? `http://localhost:5000/api/admin/courses/${courseId}`
        : "http://localhost:5000/api/admin/courses";

      const response = await fetch(url, {
        method: isEditMode ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (isEditMode
              ? "Failed to update course"
              : "Failed to create course"),
        );
      }

      navigate(isEditMode ? `/admin/courses/${courseId}` : "/admin/courses");
    } catch (error) {
      console.log(
        isEditMode ? "Update course error:" : "Create course error:",
        error,
      );
    } finally {
      setLoading(false);
    }
  };

  // Theme styles
  const titleClass = isDark ? "text-white" : "text-slate-800";

  const descriptionClass = isDark ? "text-slate-400" : "text-slate-400";

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200/80";

  const labelClass = isDark ? "text-slate-200" : "text-slate-700";

  const inputClass = isDark
    ? "bg-slate-900 border-slate-600 text-slate-100 placeholder:text-slate-500 focus:ring-blue-500/20 focus:border-blue-500"
    : "bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:ring-blue-50";

  const footerClass = isDark ? "border-slate-700" : "border-slate-100";

  const cancelButtonClass = isDark
    ? "text-slate-300 border-slate-600 hover:bg-slate-700 hover:text-white"
    : "text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-800";

  return (
    <div className="max-w-3xl space-y-6">
      <BackButton
        to={isEditMode ? `/admin/courses/${courseId}` : "/admin/courses"}
      />

      {/* Header */}
      <div>
        <h1 className={`text-2xl font-bold ${titleClass}`}>
          {isEditMode ? "Edit Course" : "Create Course"}
        </h1>

        <p className={`text-sm ${descriptionClass} mt-1`}>
          {isEditMode
            ? "Update the course information."
            : "Add a new course to the QuantiFyd portal."}
        </p>
      </div>

      {/* Form Card */}
      <div className={`${cardClass} rounded-2xl border shadow-xs p-6 sm:p-8`}>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Course Title */}
          <div>
            <label
              htmlFor="title"
              className={`block text-sm font-semibold ${labelClass} mb-2`}
            >
              Course Title <span className="text-rose-500 font-normal">*</span>
            </label>

            <input
              id="title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. React Development"
              className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className={`block text-sm font-semibold ${labelClass} mb-2`}
            >
              Description <span className="text-rose-500 font-normal">*</span>
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter detailed course overview, syllabus, or learning outcomes..."
              rows={5}
              className={`w-full border rounded-xl px-4 py-3 text-sm outline-none resize-none transition focus:ring-4 leading-relaxed ${inputClass}`}
              required
            />
          </div>

          {/* Category and Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="category"
                className={`block text-sm font-semibold ${labelClass} mb-2`}
              >
                Category <span className="text-rose-500 font-normal">*</span>
              </label>

              <input
                id="category"
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="e.g. Web Development"
                className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                required
              />
            </div>

            <div>
              <label
                htmlFor="duration"
                className={`block text-sm font-semibold ${labelClass} mb-2`}
              >
                Duration <span className="text-rose-500 font-normal">*</span>
              </label>

              <input
                id="duration"
                type="text"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                placeholder="e.g. 6 Weeks"
                className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                required
              />
            </div>
          </div>

          {/* Buttons */}
          <div
            className={`flex items-center justify-end gap-3 pt-3 border-t ${footerClass}`}
          >
            <button
              type="button"
              onClick={() => navigate("/admin/courses")}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition active:scale-95 ${cancelButtonClass}`}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center min-w-32.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition shadow-sm active:scale-95 cursor-pointer"
            >
              {loading
                ? isEditMode
                  ? "Saving..."
                  : "Creating..."
                : isEditMode
                  ? "Save Changes"
                  : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
