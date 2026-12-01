import { useEffect, useState } from "react";

import { useParams, useNavigate } from "react-router-dom";
import BackButton from "./BackButton";
import {
  CheckCircle2,
  Circle,
  PlayCircle,
  Clock,
  Play,
  ChevronRight,
  ChevronLeft,
  Lock,
} from "lucide-react";

export default function CourseLearning() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [courseCompleted, setCourseCompleted] = useState(false);
  const [assessment, setAssessment] = useState(null);
  const firstIncompleteIndex = lessons.findIndex((lesson) => !lesson.completed);

  const isLessonAccessible = (index) => {
    // Completed lessons can always be revisited
    if (lessons[index].completed) {
      return true;
    }

    // First incomplete lesson is unlocked
    return index === firstIncompleteIndex;
  };
  const handleStartAssessment = async () => {
    if (!assessment) return;

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `http://localhost:5000/api/student/assessments/${assessment.id}/start`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to start assessment");
      }

      navigate(`/student/assessment/${assessment.id}/take`);
    } catch (error) {
      console.error("Start assessment error:", error);
    }
  };

  const handleCompleteLesson = async () => {
    if (!selectedLesson) return;

    const token = localStorage.getItem("token");

    try {
      setCompleting(true);

      const response = await fetch(
        `http://localhost:5000/api/student/courses/${courseId}/lessons/${selectedLesson.id}/complete`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to complete lesson");
      }

      console.log("Lesson completed:", data);

      // Update lesson in React state
      setLessons((prevLessons) =>
        prevLessons.map((lesson) =>
          lesson.id === selectedLesson.id
            ? { ...lesson, completed: true }
            : lesson,
        ),
      );

      // Update selected lesson
      setSelectedLesson((prevLesson) => ({
        ...prevLesson,
        completed: true,
      }));

      // Update course progress/status
      setCourse((prevCourse) => ({
        ...prevCourse,
        progress: data.progress,
        status: data.status,
      }));
      if (data.courseCompleted) {
        // Final lesson completed
        setCourseCompleted(true);
      }
    } catch (error) {
      console.error("Complete lesson error:", error);
    } finally {
      setCompleting(false);
    }
  };
  const completedLessons = lessons.filter((lesson) => lesson.completed).length;

  const progress =
    lessons.length > 0
      ? Math.round((completedLessons / lessons.length) * 100)
      : 0;

  useEffect(() => {
    const getCourse = async () => {
      const token = localStorage.getItem("token");

      try {
        const response = await fetch(
          `http://localhost:5000/api/student/courses/${courseId}`,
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
        setLessons(data.lessons);
        setSelectedLesson(data.lessons[0] || null);
        const assessmentResponse = await fetch(
          "http://localhost:5000/api/student/assessments",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const assessmentData = await assessmentResponse.json();

        if (!assessmentResponse.ok) {
          throw new Error(
            assessmentData.message || "Failed to fetch assessments",
          );
        }

        const courseAssessment = assessmentData.find(
          (item) => item.course_id === Number(courseId),
        );

        setAssessment(courseAssessment || null);
      } catch (error) {
        console.error("Course learning error:", error);
      } finally {
        setLoading(false);
      }
    };

    getCourse();
  }, [courseId]);

  // IMPORTANT: don't try to use course.title before course exists
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <p className="text-slate-500">Loading course...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <p className="text-red-500">Course could not be loaded.</p>
      </div>
    );
  }
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <p className="text-slate-500">Loading course...</p>
      </div>
    );
  }

  if (!selectedLesson) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <p className="text-slate-500">No lessons available.</p>
      </div>
    );
  }
  if (courseCompleted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 max-w-lg w-full p-10 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle2 size={45} className="text-green-500" />
          </div>

          <h1 className="text-3xl font-bold text-slate-800 mb-3">
            Course Completed!
          </h1>

          <p className="text-slate-500 mb-2">
            Congratulations! You have successfully completed
          </p>

          <p className="text-lg font-semibold text-blue-600 mb-8">
            {course.title}
          </p>

          <div className="bg-blue-50 rounded-2xl p-5 mb-8">
            <p className="text-sm text-slate-500">Your Progress</p>

            <p className="text-3xl font-bold text-blue-600 mt-1">100%</p>
          </div>

          {assessment && (
            <button
              onClick={handleStartAssessment}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition mb-3"
            >
              Start Assessment
            </button>
          )}

          <button
            onClick={() => setCourseCompleted(false)}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition"
          >
            Review Course
          </button>
        </div>
      </div>
    );
  }
  return (
    <>
      <BackButton to="/student/courses" />

      <div className="flex flex-col lg:flex-row min-h-150">
        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0 bg-white lg:border-r border-b lg:border-b-0 border-slate-200 p-5">
          {/* Course Header */}
          <div className="mb-6">
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-2">
              Course
            </p>

            <h2 className="font-bold text-slate-800 text-lg leading-snug">
              {course?.title}
            </h2>

            {/* Progress */}
            <div className="mt-5">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-slate-600">
                  Course Progress
                </span>

                <span className="text-sm font-bold text-blue-600">
                  {progress}%
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-linear-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="text-xs text-slate-400 mt-2">
                {completedLessons} of {lessons.length} lessons completed
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-700">
                Course Content
              </h3>

              <span className="text-xs text-slate-400">
                {lessons.length} lessons
              </span>
            </div>

            {/* Lessons */}
            <div className="space-y-2">
              {lessons.map((lesson, index) => {
                const isActive = selectedLesson.id === lesson.id;
                const accessible = isLessonAccessible(index);

                return (
                  <button
                    key={lesson.id}
                    disabled={!accessible}
                    onClick={() => {
                      if (accessible) {
                        setSelectedLesson(lesson);
                      }
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all duration-200 ${
                      isActive
                        ? "bg-blue-50 border border-blue-100 shadow-sm"
                        : accessible
                          ? "hover:bg-slate-50 border border-transparent"
                          : "bg-slate-50 border border-transparent opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Completion / Lock Icon */}
                      <div className="shrink-0">
                        {!accessible ? (
                          <Lock size={18} className="text-slate-400" />
                        ) : lesson.completed ? (
                          <CheckCircle2 size={20} className="text-green-500" />
                        ) : isActive ? (
                          <PlayCircle size={20} className="text-blue-600" />
                        ) : (
                          <Circle size={20} className="text-slate-300" />
                        )}
                      </div>

                      {/* Lesson Information */}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-semibold truncate ${
                            isActive
                              ? "text-blue-700"
                              : lesson.completed
                                ? "text-slate-700"
                                : accessible
                                  ? "text-slate-600"
                                  : "text-slate-400"
                          }`}
                        >
                          {lesson.id}. {lesson.title}
                        </p>

                        <div className="flex items-center gap-1 mt-1">
                          <Clock size={12} className="text-slate-400" />

                          <span className="text-xs text-slate-400">
                            {lesson.duration}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main lesson area */}

        <div className="flex-1 p-4 md:p-8">
          {/* Lesson Header */}
          <div className="mb-6">
            <p className="text-sm text-blue-600 font-semibold mb-2">
              Lesson {selectedLesson.id}
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
                  {selectedLesson.title}
                </h1>

                <p className="text-slate-500 mt-2">{selectedLesson.duration}</p>
              </div>

              {selectedLesson.completed && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-50 text-green-600 text-sm font-semibold">
                  <CheckCircle2 size={18} />
                  Completed
                </div>
              )}
            </div>
          </div>

          {/* Video Area */}
          <div className="relative w-full h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden bg-slate-900 shadow-lg">
            <div className="absolute inset-0 flex items-center justify-center">
              <button className="w-20 h-20 rounded-full bg-white/95 hover:bg-white shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110">
                <Play
                  size={30}
                  className="text-blue-600 ml-1"
                  fill="currentColor"
                />
              </button>
            </div>

            <div className="absolute bottom-0 left-0 right-0 px-5 py-4 bg-linear-to-t from-black/70 to-transparent">
              <p className="text-white font-semibold">{selectedLesson.title}</p>

              <p className="text-slate-300 text-sm">
                {selectedLesson.duration}
              </p>
            </div>
          </div>

          {/* Lesson Description */}
          <div className="mt-8">
            <h2 className="text-xl font-bold text-slate-800 mb-3">
              About this lesson
            </h2>

            <p className="text-slate-500 leading-relaxed whitespace-pre-line">
              {selectedLesson.content}
            </p>
          </div>

          {/* Lesson Navigation */}
          <div className="flex flex-col sm:flex-row items-center justify-between mt-10 pt-6 border-t border-slate-200 gap-4">
            <button
              onClick={() => {
                const currentIndex = lessons.findIndex(
                  (lesson) => lesson.id === selectedLesson.id,
                );

                if (currentIndex > 0) {
                  setSelectedLesson(lessons[currentIndex - 1]);
                }
              }}
              disabled={
                lessons.findIndex(
                  (lesson) => lesson.id === selectedLesson.id,
                ) === 0
              }
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={18} />
              Previous Lesson
            </button>

            {course.status === "completed" && assessment ? (
              <button
                onClick={() => {
                  if (assessment.status === "completed") {
                    navigate(`/student/assessment/${assessment.id}/result`);
                  } else {
                    handleStartAssessment();
                  }
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
              >
                {assessment.status === "completed"
                  ? "View Result"
                  : "Start Assessment"}
              </button>
            ) : (
              !selectedLesson.completed && (
                <button
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition"
                  onClick={handleCompleteLesson}
                  disabled={selectedLesson.completed || completing}
                >
                  <CheckCircle2 size={18} />

                  {completing
                    ? "Completing..."
                    : selectedLesson.completed
                      ? "Completed"
                      : "Mark as Complete"}
                </button>
              )
            )}
            {/* Next */}
            <button
              onClick={() => {
                const currentIndex = lessons.findIndex(
                  (lesson) => lesson.id === selectedLesson.id,
                );

                if (
                  selectedLesson.completed &&
                  currentIndex < lessons.length - 1
                ) {
                  setSelectedLesson(lessons[currentIndex + 1]);
                }
              }}
              disabled={
                !selectedLesson.completed ||
                lessons.findIndex(
                  (lesson) => lesson.id === selectedLesson.id,
                ) ===
                  lessons.length - 1
              }
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl
      bg-blue-600 text-white
      hover:bg-blue-700
      disabled:opacity-40
      disabled:cursor-not-allowed
      transition"
            >
              Next Lesson
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
