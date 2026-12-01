import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function AssessmentTake() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { assessmentId } = useParams();

  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const navigate = useNavigate();

  // fetching assessments
  useEffect(() => {
    const getAssessment = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `http://localhost:5000/api/student/assessments/${assessmentId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        console.log("Assessment data:", data);

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch assessment");
        }

        setAssessment(data.assessment);
        setQuestions(data.questions);
      } catch (error) {
        console.log("Assessment fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    getAssessment();
  }, [assessmentId]);

  // answer function
  const handleAnswerSelect = (questionId, option) => {
    setAnswers((previousAnswers) => {
      // If the same option is clicked again, remove the answer
      if (previousAnswers[questionId] === option) {
        const updatedAnswers = { ...previousAnswers };
        delete updatedAnswers[questionId];
        return updatedAnswers;
      }

      // Otherwise select the new option
      return {
        ...previousAnswers,
        [questionId]: option,
      };
    });
  };

  // submit function
  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("token");

      const formattedAnswers = Object.entries(answers).map(
        ([questionId, selectedOption]) => ({
          questionId: Number(questionId),
          selectedOption,
        }),
      );

      const response = await fetch(
        `http://localhost:5000/api/student/assessments/${assessmentId}/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            answers: formattedAnswers,
          }),
        },
      );

      const data = await response.json();

      console.log("Submit result:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit assessment");
      }

      // Navigate to results page with result data
      navigate(`/student/assessment/${assessmentId}/result`, {
        state: {
          score: data.score,
          totalMarks: data.totalMarks,
          passingaMarks: data.passingaMarks,
          passed: data.passed,
        },
      });
    } catch (error) {
      console.log("Assessment submit error:", error);
    }
  };

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-100 shadow-xs";
  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";

  // loading check
  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <p className={subtextClass}>Loading assessment...</p>
      </div>
    );
  }

  // the ui
  return (
    <div
      className={`max-w-4xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <BackButton to="/student/assessment" />

      {/* Assessment Header */}
      <div className={`rounded-2xl border p-6 transition-colors ${cardClass}`}>
        <h1 className={`text-2xl font-bold ${headingClass}`}>
          {assessment?.title}
        </h1>

        <p className={`mt-2 ${subtextClass}`}>{assessment?.description}</p>

        <div className="flex flex-wrap gap-4 sm:gap-6 mt-4 text-sm">
          <p>
            <span className={subtextClass}>Total Marks:</span>{" "}
            <span className={`font-semibold ${headingClass}`}>
              {assessment?.total_marks}
            </span>
          </p>

          <p>
            <span className={subtextClass}>Passing Marks:</span>{" "}
            <span className={`font-semibold ${headingClass}`}>
              {assessment?.passing_marks}
            </span>
          </p>

          <p>
            <span className={subtextClass}>Questions:</span>{" "}
            <span className={`font-semibold ${headingClass}`}>
              {questions.length}
            </span>
          </p>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {questions.map((question, index) => (
          <div
            key={question.id}
            className={`rounded-2xl border p-6 transition-colors ${cardClass}`}
          >
            {/* Question */}
            <div className="flex gap-3">
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-semibold shrink-0 text-sm ${
                  isDark
                    ? "bg-blue-950/70 text-blue-400 border border-blue-800/60"
                    : "bg-blue-100 text-blue-600"
                }`}
              >
                {index + 1}
              </span>

              <h2 className={`text-lg font-semibold ${headingClass}`}>
                {question.question_text}
              </h2>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              {[
                { key: "A", text: question.option_a },
                { key: "B", text: question.option_b },
                { key: "C", text: question.option_c },
                { key: "D", text: question.option_d },
              ].map((opt) => {
                const isSelected = answers[question.id] === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleAnswerSelect(question.id, opt.key)}
                    className={`text-left border rounded-xl p-4 transition cursor-pointer flex items-start gap-2 ${
                      isSelected
                        ? isDark
                          ? "border-blue-500 bg-blue-950/50 text-blue-200"
                          : "border-blue-600 bg-blue-50 text-blue-950"
                        : isDark
                        ? "border-slate-700 bg-slate-800 hover:border-slate-600 hover:bg-slate-750 text-slate-300"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <span
                      className={`font-semibold shrink-0 ${
                        isSelected
                          ? isDark
                            ? "text-blue-400"
                            : "text-blue-600"
                          : isDark
                          ? "text-slate-400"
                          : "text-slate-500"
                      }`}
                    >
                      {opt.key}.
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* submit */}
      <div className="flex justify-end mt-8">
        <button
          onClick={handleSubmit}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition cursor-pointer shadow-xs"
        >
          Submit Assessment
        </button>
      </div>
    </div>
  );
}
