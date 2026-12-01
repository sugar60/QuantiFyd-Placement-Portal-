import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardCheck,
  Clock,
  CircleCheck,
  Play,
  Eye,
} from "lucide-react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function Assessments() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const handleStartAssessment = async (assessmentId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/student/assessments/${assessmentId}/start`,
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

      console.log("Start assessment:", data);

      // Move to the assessment questions page
      navigate(`/student/assessment/${assessmentId}/take`);
    } catch (error) {
      console.log("Start assessment error:", error);
    }
  };

  // to view the result
  const handleViewResult = async (assessmentId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/student/assessments/${assessmentId}/result`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch result");
      }

      console.log("Assessment result:", data);

      navigate(`/student/assessment/${assessmentId}/result`, {
        state: data,
      });
    } catch (error) {
      console.log("View result error:", error);
    }
  };

  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getAssessments = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/student/assessments",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch assessments");
        }

        setAssessments(data);
      } catch (error) {
        console.log("Assessment error:", error);
      } finally {
        setLoading(false);
      }
    };

    getAssessments();
  }, []);

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-100 shadow-xs";
  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const innerCardClass = isDark
    ? "bg-slate-700/40 border-slate-750"
    : "bg-slate-50 border-slate-100";

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <p className={subtextClass}>Loading assessments...</p>
      </div>
    );
  }

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <BackButton to="/student" />

      {/* Header Banner */}
      <div
        className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 transition-colors duration-300 shadow-md ${
          isDark
            ? "bg-linear-to-br from-slate-900 via-slate-800 to-blue-950 border border-slate-700/80"
            : "bg-linear-to-br from-blue-600 via-blue-600 to-indigo-700"
        }`}
      >
        {/* Ambient background glows */}
        <div
          className={`absolute -top-20 -right-20 w-64 h-64 rounded-full ${
            isDark ? "bg-blue-500/10 blur-2xl" : "bg-white/10"
          }`}
        />
        <div
          className={`absolute -bottom-24 -left-16 w-56 h-56 rounded-full ${
            isDark ? "bg-indigo-500/10 blur-2xl" : "bg-white/10"
          }`}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 sm:gap-5">
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-md shrink-0 transition-colors ${
                isDark
                  ? "bg-slate-800 border border-slate-700 text-blue-400"
                  : "bg-white text-blue-600"
              }`}
            >
              <ClipboardCheck size={32} className="sm:w-9 sm:h-9" />
            </div>

            <div className="text-white">
              <h1 className="text-2xl sm:text-3xl font-bold">Assessments</h1>

              <div className="flex items-center gap-2 mt-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-xs">
                  Complete your assessments and track your results.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 mb-6">
        <div className="mb-4">
          <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
            Available Assessments
          </h2>
          <p className={`text-xs ${subtextClass} mt-0.5`}>
            Test your knowledge and earn marks.
          </p>
        </div>

        {/* No assessments */}
        {assessments.length === 0 ? (
          <div
            className={`text-center py-16 rounded-2xl border flex flex-col items-center ${cardClass}`}
          >
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${
                isDark ? "bg-slate-700 text-blue-400" : "bg-blue-50 text-blue-500"
              }`}
            >
              <ClipboardCheck size={32} />
            </div>
            <h2 className={`text-xl font-semibold mb-2 ${headingClass}`}>
              No assessments yet
            </h2>
            <p className={`max-w-md ${subtextClass}`}>
              Assessments unlock once you enroll in a course. Enroll or complete
              a course to see assessments here.
            </p>
            <button
              onClick={() => navigate("/student/courses")}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition mt-8 shadow-xs cursor-pointer"
            >
              Browse Courses
            </button>
          </div>
        ) : (
          /* Assessment cards */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {assessments.map((assessment) => {
              const status = assessment.status;

              return (
                <div
                  key={assessment.id}
                  className={`rounded-2xl p-6 border transition-colors ${cardClass}`}
                >
                  {/* Top section */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                          isDark
                            ? "bg-blue-950/60 text-blue-400 border border-blue-800/50"
                            : "bg-blue-50 text-blue-600 border border-blue-100"
                        }`}
                      >
                        <ClipboardCheck size={24} />
                      </div>

                      <div>
                        <h2 className={`text-lg font-semibold ${headingClass}`}>
                          {assessment.title}
                        </h2>

                        <p className={`text-sm mt-1 ${subtextClass}`}>
                          {assessment.type}
                        </p>
                      </div>
                    </div>

                    {/* Status */}
                    {status === "completed" && (
                      <span
                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                          isDark
                            ? "bg-green-950/60 text-green-300 border border-green-800/60"
                            : "bg-green-100 text-green-700 border border-green-200"
                        }`}
                      >
                        <CircleCheck size={14} />
                        Completed
                      </span>
                    )}

                    {status === "in_progress" && (
                      <span
                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                          isDark
                            ? "bg-yellow-950/60 text-yellow-300 border border-yellow-800/60"
                            : "bg-yellow-100 text-yellow-700 border border-yellow-200"
                        }`}
                      >
                        <Clock size={14} />
                        In Progress
                      </span>
                    )}

                    {status === "not_started" && (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          isDark
                            ? "bg-blue-950/60 text-blue-300 border border-blue-800/60"
                            : "bg-blue-100 text-blue-700 border border-blue-200"
                        }`}
                      >
                        Not Started
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p
                    className={`text-sm mt-5 leading-6 ${
                      isDark ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {assessment.description}
                  </p>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className={`rounded-xl p-4 border ${innerCardClass}`}>
                      <p className={`text-xs ${subtextClass}`}>Total Marks</p>
                      <p className={`text-lg font-semibold mt-1 ${headingClass}`}>
                        {assessment.total_marks}
                      </p>
                    </div>

                    <div className={`rounded-xl p-4 border ${innerCardClass}`}>
                      <p className={`text-xs ${subtextClass}`}>Passing Marks</p>
                      <p className={`text-lg font-semibold mt-1 ${headingClass}`}>
                        {assessment.passing_marks}
                      </p>
                    </div>
                  </div>

                  {/* Button */}
                  <div className="mt-6">
                    {status === "completed" ? (
                      <button
                        onClick={() => handleViewResult(assessment.id)}
                        className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition cursor-pointer shadow-xs"
                      >
                        <Eye size={18} />
                        View Result
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStartAssessment(assessment.id)}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium transition cursor-pointer shadow-xs"
                      >
                        <Play size={18} />
                        Start Assessment
                      </button>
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
