import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function AssessmentResult() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { assessmentId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const getResult = async () => {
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

        setResult(data);
      } catch (error) {
        console.log("Result fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    getResult();
  }, [assessmentId]);

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-100 shadow-xs";
  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const innerCardClass = isDark
    ? "bg-slate-700/40 border-slate-700"
    : "bg-slate-50 border-slate-100";

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <p className={subtextClass}>Loading result...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-center">
          <p className={subtextClass}>Result not found.</p>

          <button
            onClick={() => navigate("/student/assessment")}
            className="mt-4 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition cursor-pointer shadow-xs"
          >
            Back to Assessments
          </button>
        </div>
      </div>
    );
  }

  const { score, totalMarks, passingMarks, passed } = result;
  const percentage = Math.round((score / totalMarks) * 100);

  return (
    <div
      className={`max-w-4xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* Back Button */}
      <BackButton to="/student/assessment" />

      {/* Main Result Card */}
      <div
        className={`rounded-3xl border overflow-hidden transition-colors ${cardClass}`}
      >
        {/* Header */}
        <div
          className={`px-8 py-10 text-white text-center transition-colors relative overflow-hidden ${
            isDark
              ? "bg-linear-to-br from-slate-900 via-slate-800 to-blue-950 border-b border-slate-700"
              : "bg-linear-to-br from-blue-600 via-blue-600 to-indigo-700"
          }`}
        >
          <div
            className={`absolute -top-16 -right-16 w-48 h-48 rounded-full ${
              isDark ? "bg-blue-500/10 blur-xl" : "bg-white/10"
            }`}
          />
          <div
            className={`absolute -bottom-16 -left-16 w-48 h-48 rounded-full ${
              isDark ? "bg-indigo-500/10 blur-xl" : "bg-white/10"
            }`}
          />

          <div className="relative z-10">
            <p className="text-blue-100 text-sm font-medium">
              Assessment Completed
            </p>

            <h1 className="text-3xl font-bold mt-2">Great job!</h1>

            <p className="text-blue-100/90 text-sm mt-2">
              Your assessment has been submitted successfully.
            </p>
          </div>
        </div>

        {/* Result */}
        <div className="px-6 py-8 sm:px-8 sm:py-10">
          {/* Status */}
          <div className="flex flex-col items-center">
            {passed ? (
              <>
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center ${
                    isDark
                      ? "bg-green-950/60 border border-green-800/60 text-green-400"
                      : "bg-green-50 text-green-500"
                  }`}
                >
                  <CheckCircle size={48} />
                </div>

                <h2 className="text-2xl font-bold text-green-500 mt-4">
                  Passed
                </h2>
              </>
            ) : (
              <>
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center ${
                    isDark
                      ? "bg-red-950/60 border border-red-800/60 text-red-400"
                      : "bg-red-50 text-red-500"
                  }`}
                >
                  <XCircle size={48} />
                </div>

                <h2 className="text-2xl font-bold text-red-500 mt-4">
                  Not Passed
                </h2>
              </>
            )}
          </div>

          {/* Score */}
          <div className="text-center mt-8">
            <p className="text-6xl font-bold text-blue-500">
              {score}
              <span className={`text-3xl ${subtextClass}`}>/{totalMarks}</span>
            </p>

            <p className={`mt-2 text-sm ${subtextClass}`}>Your Score</p>
          </div>

          {/* Progress */}
          <div className="max-w-md mx-auto mt-8">
            <div className="flex justify-between text-sm mb-2">
              <span className={subtextClass}>Score Progress</span>

              <span className={`font-semibold ${headingClass}`}>
                {percentage}%
              </span>
            </div>

            <div
              className={`w-full h-3 rounded-full overflow-hidden ${
                isDark ? "bg-slate-700" : "bg-slate-100"
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  passed ? "bg-green-500" : "bg-red-500"
                }`}
                style={{
                  width: `${Math.min(Math.max(percentage, 0), 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
            <div className={`rounded-2xl p-5 text-center border ${innerCardClass}`}>
              <p className={`text-sm ${subtextClass}`}>Your Score</p>
              <p className={`text-xl font-bold mt-1 ${headingClass}`}>
                {score}/{totalMarks}
              </p>
            </div>

            <div className={`rounded-2xl p-5 text-center border ${innerCardClass}`}>
              <p className={`text-sm ${subtextClass}`}>Passing Marks</p>
              <p className={`text-xl font-bold mt-1 ${headingClass}`}>
                {passingMarks}
              </p>
            </div>

            <div className={`rounded-2xl p-5 text-center border ${innerCardClass}`}>
              <p className={`text-sm ${subtextClass}`}>Percentage</p>
              <p className={`text-xl font-bold mt-1 ${headingClass}`}>
                {percentage}%
              </p>
            </div>
          </div>

          {/* Bottom Button */}
          <div className="flex justify-center mt-10">
            <button
              onClick={() => navigate("/student/assessment")}
              className="bg-blue-600 text-white px-7 py-3 rounded-xl font-semibold hover:bg-blue-700 transition cursor-pointer shadow-xs"
            >
              Back to Assessments
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
