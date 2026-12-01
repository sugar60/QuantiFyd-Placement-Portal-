import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function PrdmScore() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [prdmData, setPrdmData] = useState(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPrdmScore = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:5000/api/student/prdm", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch PRDM score");
        }

        const data = await response.json();
        setPrdmData(data);

        // Animate the circular progress bar
        const timer = setTimeout(() => {
          setProgress(data.overallScore || 0);
        }, 200);

        return () => clearTimeout(timer);
      } catch (err) {
        console.error("PRDM Score Error:", err);
        setError("Unable to load PRDM score.");
      } finally {
        setLoading(false);
      }
    };

    fetchPrdmScore();
  }, []);

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const dividerClass = isDark ? "border-slate-700" : "border-slate-100";

  if (loading) {
    return (
      <div
        className={`rounded-2xl border p-6 flex items-center justify-center min-h-64 ${cardClass}`}
      >
        <p className={`text-sm ${subtextClass}`}>Loading PRDM score...</p>
      </div>
    );
  }

  if (error || !prdmData) {
    return (
      <div
        className={`rounded-2xl border p-6 flex items-center justify-center min-h-64 ${cardClass}`}
      >
        <p className="text-sm text-rose-500">
          {error || "PRDM data not available."}
        </p>
      </div>
    );
  }

  const categories = prdmData.categories;

  const scores = [
    categories.courses,
    categories.assessments,
    categories.loginConsistency,
    categories.certificates,
    categories.events,
  ];

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 transition-all duration-300 ${cardClass}`}>
      {/* Header */}
      <div className="mb-4">
        <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
          PRDM Score Breakdown
        </h2>

        <p className={`text-xs mt-0.5 ${subtextClass}`}>
          Your placement readiness score performance
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
        {/* Overall Score */}
        <div className="flex flex-col items-center justify-center py-2">
          <div className="relative w-36 h-36 sm:w-40 sm:h-40">
            <CircularProgressbar
              value={progress}
              maxValue={prdmData.maxScore}
              styles={buildStyles({
                pathTransitionDuration: 1.5,
                pathColor: "#2563EB",
                trailColor: isDark ? "#334155" : "#E2E8F0",
              })}
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <h2 className="text-2xl sm:text-3xl font-bold text-blue-500">
                {prdmData.overallScore}
              </h2>

              <p className={`text-xs ${subtextClass}`}>/{prdmData.maxScore}</p>
            </div>
          </div>

          <p
            className={`mt-3 text-xs sm:text-sm font-medium ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            Overall PRDM Score
          </p>
        </div>

        {/* Category Scores */}
        <div className="space-y-2.5">
          {scores.map((score) => (
            <div key={score.title}>
              <div className="flex justify-between mb-1.5">
                <span
                  className={`text-xs sm:text-sm font-medium ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  {score.title}
                </span>

                <span
                  className={`text-xs font-semibold ${
                    isDark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {score.score}/{score.maxScore}
                </span>
              </div>

              <div
                className={`w-full h-1.5 rounded-full overflow-hidden ${
                  isDark ? "bg-slate-700" : "bg-slate-100"
                }`}
              >
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      score.maxScore > 0
                        ? (score.score / score.maxScore) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* View Full Breakdown */}
      <div className={`flex justify-center mt-4 pt-3 border-t ${dividerClass}`}>
        <button
          className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition cursor-pointer ${
            isDark
              ? "text-blue-400 hover:bg-slate-700"
              : "text-blue-600 hover:bg-blue-50"
          }`}
          onClick={() => navigate("/student/prdm")}
        >
          View Full PRDM Breakdown →
        </button>
      </div>
    </div>
  );
}
