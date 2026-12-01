import { useEffect, useState } from "react";
import {
  ClipboardList,
  CheckCircle2,
  Award,
  Plus,
  Search,
  BookOpen,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  CircleHelp,
  Users,
  LoaderCircle,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const API_BASE = "http://localhost:5000";

export default function FacultyAssessments() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Theme classes (Faculty Slate / Sky-Blue palette)
  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";
  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";
  const modalBg = isDark
    ? "bg-slate-900 border border-slate-700 text-slate-100"
    : "bg-white border border-slate-200 text-slate-800";
  const inputCls = isDark
    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-sky-500"
    : "bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-slate-600";
  const labelCls = isDark ? "text-slate-300" : "text-slate-600";
  const dividerCls = isDark ? "border-slate-700" : "border-slate-200";

  // Data
  const [assessments, setAssessments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  // Create / Edit Assessment Modal
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState(null);
  const [savingAssessment, setSavingAssessment] = useState(false);
  const [formError, setFormError] = useState("");

  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("quiz");
  const [totalMarks, setTotalMarks] = useState("100");
  const [passingMarks, setPassingMarks] = useState("40");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");

  // Delete Assessment Modal
  const [assessmentToDelete, setAssessmentToDelete] = useState(null);
  const [deletingAssessment, setDeletingAssessment] = useState(false);

  // Questions Modal
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [showQuestionsModal, setShowQuestionsModal] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // Add / Edit Question Form
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [questionError, setQuestionError] = useState("");

  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctOption, setCorrectOption] = useState("A");
  const [marks, setMarks] = useState("5");
  const [questionOrder, setQuestionOrder] = useState("1");

  // Submissions Modal
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  const authHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json",
  });

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/faculty/assessments`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      if (res.ok && data.assessments) {
        setAssessments(data.assessments);
      }
    } catch (err) {
      console.error("Fetch assessments error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/faculty/courses`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      if (res.ok && data.courses) {
        setCourses(data.courses);
      }
    } catch (err) {
      console.error("Fetch courses error:", err);
    }
  };

  useEffect(() => {
    fetchAssessments();
    fetchCourses();
  }, []);

  // Assessment Create / Edit handlers
  const resetAssessmentForm = () => {
    setCourseId(courses[0]?.id ? String(courses[0].id) : "");
    setTitle("");
    setType("quiz");
    setTotalMarks("100");
    setPassingMarks("40");
    setDueDate("");
    setDescription("");
    setEditingAssessment(null);
    setFormError("");
  };

  const openCreateModal = () => {
    resetAssessmentForm();
    setShowAssessmentModal(true);
  };

  const openEditModal = (a) => {
    setEditingAssessment(a);
    setCourseId(String(a.course_id || ""));
    setTitle(a.title || "");
    setType(a.type || "quiz");
    setTotalMarks(String(a.total_marks ?? 100));
    setPassingMarks(String(a.passing_marks ?? 40));
    setDueDate(a.due_date ? String(a.due_date).split("T")[0] : "");
    setDescription(a.description || "");
    setFormError("");
    setShowAssessmentModal(true);
  };

  const handleSaveAssessment = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!courseId || !title.trim()) {
      setFormError("Please select a course and enter an assessment title.");
      return;
    }

    if (
      Number(totalMarks) <= 0 ||
      Number(passingMarks) < 0 ||
      Number(passingMarks) > Number(totalMarks)
    ) {
      setFormError(
        "Total marks must be > 0 and passing marks must be between 0 and total marks.",
      );
      return;
    }

    try {
      setSavingAssessment(true);
      const url = editingAssessment
        ? `${API_BASE}/api/faculty/assessments/${editingAssessment.id}`
        : `${API_BASE}/api/faculty/assessments`;

      const res = await fetch(url, {
        method: editingAssessment ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          courseId: Number(courseId),
          title: title.trim(),
          type,
          description: description.trim(),
          totalMarks: Number(totalMarks),
          passingMarks: Number(passingMarks),
          dueDate: dueDate || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.message || "Failed to save assessment.");
        return;
      }

      setShowAssessmentModal(false);
      await fetchAssessments();
    } catch (err) {
      console.error("Save assessment error:", err);
      setFormError("Network error while saving assessment.");
    } finally {
      setSavingAssessment(false);
    }
  };

  const handleDeleteAssessment = async () => {
    if (!assessmentToDelete) return;
    try {
      setDeletingAssessment(true);
      const res = await fetch(
        `${API_BASE}/api/faculty/assessments/${assessmentToDelete.id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        },
      );
      if (res.ok) {
        setAssessmentToDelete(null);
        await fetchAssessments();
      }
    } catch (err) {
      console.error("Delete assessment error:", err);
    } finally {
      setDeletingAssessment(false);
    }
  };

  // Questions handlers
  const fetchQuestions = async (assessmentId) => {
    try {
      setLoadingQuestions(true);
      const res = await fetch(
        `${API_BASE}/api/faculty/assessments/${assessmentId}/questions`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        },
      );
      const data = await res.json();
      if (res.ok) {
        setQuestions(data.questions || []);
      }
    } catch (err) {
      console.error("Fetch questions error:", err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const openQuestionsModal = (a) => {
    setSelectedAssessment(a);
    setShowQuestionForm(false);
    setEditingQuestion(null);
    setQuestionError("");
    setShowQuestionsModal(true);
    fetchQuestions(a.id);
  };

  const openAddQuestion = () => {
    setEditingQuestion(null);
    setQuestionText("");
    setOptionA("");
    setOptionB("");
    setOptionC("");
    setOptionD("");
    setCorrectOption("A");
    setMarks("5");
    setQuestionOrder(String(questions.length + 1));
    setQuestionError("");
    setShowQuestionForm(true);
  };

  const openEditQuestion = (q) => {
    setEditingQuestion(q);
    setQuestionText(q.question_text);
    setOptionA(q.option_a);
    setOptionB(q.option_b);
    setOptionC(q.option_c);
    setOptionD(q.option_d);
    setCorrectOption(q.correct_option);
    setMarks(String(q.marks));
    setQuestionOrder(String(q.question_order));
    setQuestionError("");
    setShowQuestionForm(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    setQuestionError("");

    if (
      !questionText.trim() ||
      !optionA.trim() ||
      !optionB.trim() ||
      !optionC.trim() ||
      !optionD.trim()
    ) {
      setQuestionError("Question text and all 4 options are required.");
      return;
    }

    try {
      setSavingQuestion(true);
      const url = editingQuestion
        ? `${API_BASE}/api/faculty/questions/${editingQuestion.id}`
        : `${API_BASE}/api/faculty/assessments/${selectedAssessment.id}/questions`;

      const res = await fetch(url, {
        method: editingQuestion ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          questionText: questionText.trim(),
          optionA: optionA.trim(),
          optionB: optionB.trim(),
          optionC: optionC.trim(),
          optionD: optionD.trim(),
          correctOption,
          marks: Number(marks),
          questionOrder: Number(questionOrder),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setQuestionError(data.message || "Failed to save question.");
        return;
      }

      setShowQuestionForm(false);
      await fetchQuestions(selectedAssessment.id);
      await fetchAssessments();
    } catch (err) {
      console.error("Save question error:", err);
      setQuestionError("Network error while saving question.");
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    try {
      const res = await fetch(
        `${API_BASE}/api/faculty/questions/${questionId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        },
      );
      if (res.ok && selectedAssessment) {
        await fetchQuestions(selectedAssessment.id);
        await fetchAssessments();
      }
    } catch (err) {
      console.error("Delete question error:", err);
    }
  };

  // Submissions handler
  const openSubmissionsModal = async (a) => {
    setSelectedAssessment(a);
    setSubmissions([]);
    setShowSubmissionsModal(true);
    try {
      setLoadingSubmissions(true);
      const res = await fetch(
        `${API_BASE}/api/faculty/assessments/${a.id}/submissions`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        },
      );
      const data = await res.json();
      if (res.ok) {
        setSubmissions(data.submissions || []);
      }
    } catch (err) {
      console.error("Fetch submissions error:", err);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  // Filtered assessments
  const filteredAssessments = assessments.filter((a) => {
    const matchesSearch =
      a.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.course_title?.toLowerCase().includes(search.toLowerCase()) ||
      a.description?.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "all" || a.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const typeBadgeCls = (t) => {
    switch (t) {
      case "quiz":
        return isDark
          ? "bg-sky-950/70 text-sky-400 border border-sky-800/50"
          : "bg-sky-50 text-sky-700 border border-sky-200";
      case "practical":
        return isDark
          ? "bg-indigo-950/70 text-indigo-400 border border-indigo-800/50"
          : "bg-indigo-50 text-indigo-700 border border-indigo-200";
      case "assignment":
        return isDark
          ? "bg-amber-950/60 text-amber-400 border border-amber-800/50"
          : "bg-amber-50 text-amber-700 border border-amber-200";
      case "final":
        return isDark
          ? "bg-rose-950/60 text-rose-400 border border-rose-800/50"
          : "bg-rose-50 text-rose-700 border border-rose-200";
      default:
        return isDark
          ? "bg-slate-700 text-slate-300"
          : "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${textHead}`}>
            Assessments & Evaluations
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Create evaluations, manage MCQ question banks, and monitor cohort
            submissions.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition cursor-pointer shrink-0"
        >
          <Plus size={18} />
          <span>Create Assessment</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search
            size={17}
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
          />
          <input
            type="text"
            placeholder="Search by title or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 text-sm rounded-xl border outline-none transition ${inputCls}`}
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {["all", "quiz", "practical", "assignment", "final"].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
                typeFilter === t
                  ? "bg-sky-600 text-white shadow-xs"
                  : isDark
                    ? "bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <LoaderCircle
            size={28}
            className="mx-auto mb-2 animate-spin text-sky-500"
          />
          <p className={`text-sm ${textSub}`}>Loading assessments...</p>
        </div>
      ) : filteredAssessments.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <ClipboardList size={36} className="mx-auto mb-2 text-slate-400" />
          <p className={`text-sm font-medium ${textHead}`}>
            No assessments found
          </p>
          <p className={`text-xs mt-1 ${textSub}`}>
            {assessments.length === 0
              ? "Click 'Create Assessment' to add your first evaluation."
              : "Try adjusting your search or type filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAssessments.map((a) => {
            const passRate =
              a.submissionCount > 0
                ? Math.round((a.passCount / a.submissionCount) * 100)
                : 0;

            return (
              <div
                key={a.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition-all hover:shadow-md ${cardBg}`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ${typeBadgeCls(
                        a.type,
                      )}`}
                    >
                      {a.type || "quiz"}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${
                          isDark
                            ? "bg-slate-700 text-slate-300"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {a.total_marks} Marks (Pass: {a.passing_marks})
                      </span>
                    </div>
                  </div>

                  {/* Title & Course */}
                  <h3 className={`text-base font-bold line-clamp-1 ${textHead}`}>
                    {a.title}
                  </h3>

                  <div
                    className={`flex items-center gap-1.5 text-xs font-medium mt-1 ${
                      isDark ? "text-sky-400" : "text-sky-600"
                    }`}
                  >
                    <BookOpen size={13} className="shrink-0" />
                    <span className="truncate">{a.course_title}</span>
                  </div>

                  <p
                    className={`text-xs mt-2.5 line-clamp-2 leading-relaxed ${textSub}`}
                  >
                    {a.description ||
                      "Assessment module for syllabus evaluation."}
                  </p>

                  {/* Metadata */}
                  <div
                    className={`flex items-center justify-between text-xs mt-3 ${textSub}`}
                  >
                    <span className="flex items-center gap-1">
                      <CircleHelp size={13} />
                      {a.questionCount || 0} Questions
                    </span>
                    {a.due_date && (
                      <span className="flex items-center gap-1">
                        <CalendarDays size={13} />
                        Due {new Date(a.due_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Stats + Actions */}
                <div
                  className={`mt-4 pt-4 border-t space-y-3 ${dividerCls}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400">
                        <Award size={15} />
                        {a.submissionCount || 0} Submissions
                      </span>

                      <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <CheckCircle2 size={15} className="text-sky-500" />
                        {passRate}% Pass Rate
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-sky-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${passRate}%` }}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openQuestionsModal(a)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                          isDark
                            ? "bg-slate-700/80 text-slate-200 hover:bg-slate-700"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                        }`}
                      >
                        <CircleHelp size={13} />
                        Questions
                      </button>

                      <button
                        onClick={() => openSubmissionsModal(a)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                          isDark
                            ? "bg-sky-950/60 text-sky-300 border border-sky-800/40 hover:bg-sky-900/60"
                            : "bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100"
                        }`}
                      >
                        <Users size={13} />
                        Results
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(a)}
                        title="Edit assessment"
                        className={`p-1.5 rounded-lg transition cursor-pointer ${
                          isDark
                            ? "text-slate-400 hover:text-slate-100 hover:bg-slate-700"
                            : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                        }`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setAssessmentToDelete(a)}
                        title="Delete assessment"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= CREATE / EDIT ASSESSMENT MODAL ================= */}
      {showAssessmentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div
            className={`w-full max-w-lg rounded-2xl shadow-xl p-6 space-y-5 ${modalBg}`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingAssessment ? "Edit Assessment" : "Create Assessment"}
              </h2>
              <button
                onClick={() => setShowAssessmentModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl text-xs font-medium bg-rose-500/15 text-rose-500 border border-rose-500/30">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveAssessment} className="space-y-4">
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                  Course
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  required
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                >
                  <option value="">Select course...</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Data Structures Midterm Quiz"
                  required
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  >
                    <option value="quiz">Quiz</option>
                    <option value="practical">Practical</option>
                    <option value="assignment">Assignment</option>
                    <option value="final">Final</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Due Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Total Marks
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    required
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                    Passing Marks
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={passingMarks}
                    onChange={(e) => setPassingMarks(e.target.value)}
                    required
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Instructions or syllabus topics covered..."
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none resize-none ${inputCls}`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssessmentModal(false)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                    isDark
                      ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAssessment}
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white disabled:opacity-60 cursor-pointer"
                >
                  {savingAssessment
                    ? "Saving..."
                    : editingAssessment
                      ? "Update Assessment"
                      : "Create Assessment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE ASSESSMENT MODAL ================= */}
      {assessmentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className={`w-full max-w-md rounded-2xl shadow-xl p-6 space-y-4 ${modalBg}`}>
            <h3 className="text-lg font-bold">Delete Assessment</h3>
            <p className={`text-sm ${textSub}`}>
              Are you sure you want to delete{" "}
              <span className={`font-semibold ${textHead}`}>
                {assessmentToDelete.title}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setAssessmentToDelete(null)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                  isDark
                    ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAssessment}
                disabled={deletingAssessment}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-60 cursor-pointer"
              >
                {deletingAssessment ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= QUESTIONS MANAGER MODAL ================= */}
      {showQuestionsModal && selectedAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div
            className={`w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl shadow-xl overflow-hidden ${modalBg}`}
          >
            <div className={`flex items-center justify-between px-6 py-4 border-b ${dividerCls}`}>
              <div>
                <h2 className="text-lg font-bold">{selectedAssessment.title}</h2>
                <p className={`text-xs ${textSub}`}>
                  Manage MCQ questions ({questions.length} total)
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!showQuestionForm && (
                  <button
                    onClick={openAddQuestion}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
                  >
                    <Plus size={15} />
                    Add Question
                  </button>
                )}
                <button
                  onClick={() => setShowQuestionsModal(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {showQuestionForm ? (
                <form onSubmit={handleSaveQuestion} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">
                      {editingQuestion ? "Edit Question" : "New Question"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowQuestionForm(false)}
                      className={`text-xs font-semibold ${textSub} hover:underline cursor-pointer`}
                    >
                      Back to list
                    </button>
                  </div>

                  {questionError && (
                    <div className="p-3 rounded-xl text-xs font-medium bg-rose-500/15 text-rose-500 border border-rose-500/30">
                      {questionError}
                    </div>
                  )}

                  <div>
                    <label className={`block text-xs font-semibold mb-1.5 ${labelCls}`}>
                      Question Text
                    </label>
                    <textarea
                      rows={2}
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      required
                      className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                        Option A
                      </label>
                      <input
                        type="text"
                        value={optionA}
                        onChange={(e) => setOptionA(e.target.value)}
                        required
                        className={`w-full px-3 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                        Option B
                      </label>
                      <input
                        type="text"
                        value={optionB}
                        onChange={(e) => setOptionB(e.target.value)}
                        required
                        className={`w-full px-3 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                        Option C
                      </label>
                      <input
                        type="text"
                        value={optionC}
                        onChange={(e) => setOptionC(e.target.value)}
                        required
                        className={`w-full px-3 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                        Option D
                      </label>
                      <input
                        type="text"
                        value={optionD}
                        onChange={(e) => setOptionD(e.target.value)}
                        required
                        className={`w-full px-3 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                        Correct Option
                      </label>
                      <select
                        value={correctOption}
                        onChange={(e) => setCorrectOption(e.target.value)}
                        className={`w-full px-3 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                      >
                        <option value="A">Option A</option>
                        <option value="B">Option B</option>
                        <option value="C">Option C</option>
                        <option value="D">Option D</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                        Marks
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={marks}
                        onChange={(e) => setMarks(e.target.value)}
                        required
                        className={`w-full px-3 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                        Order
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={questionOrder}
                        onChange={(e) => setQuestionOrder(e.target.value)}
                        required
                        className={`w-full px-3 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowQuestionForm(false)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                        isDark
                          ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingQuestion}
                      className="px-5 py-2 rounded-xl text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white disabled:opacity-60 cursor-pointer"
                    >
                      {savingQuestion ? "Saving..." : "Save Question"}
                    </button>
                  </div>
                </form>
              ) : loadingQuestions ? (
                <div className="py-10 text-center">
                  <LoaderCircle className="mx-auto animate-spin text-sky-500" />
                </div>
              ) : questions.length === 0 ? (
                <div className="py-10 text-center">
                  <CircleHelp size={32} className="mx-auto mb-2 text-slate-400" />
                  <p className={`text-sm font-medium ${textHead}`}>
                    No questions added yet
                  </p>
                  <p className={`text-xs mt-1 ${textSub}`}>
                    Click "Add Question" to create the first MCQ.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {questions.map((q) => (
                    <div
                      key={q.id}
                      className={`p-4 rounded-xl border ${
                        isDark
                          ? "bg-slate-800/70 border-slate-700"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-xs font-bold text-sky-500">
                            Q{q.question_order} • {q.marks} Marks
                          </span>
                          <p className={`text-sm font-semibold ${textHead}`}>
                            {q.question_text}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => openEditQuestion(q)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500 cursor-pointer"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs">
                        {["A", "B", "C", "D"].map((opt) => {
                          const val = q[`option_${opt.toLowerCase()}`];
                          const isCorrect = q.correct_option === opt;
                          return (
                            <div
                              key={opt}
                              className={`px-3 py-1.5 rounded-lg border ${
                                isCorrect
                                  ? isDark
                                    ? "bg-sky-950/60 border-sky-700 text-sky-300 font-semibold"
                                    : "bg-sky-50 border-sky-300 text-sky-800 font-semibold"
                                  : isDark
                                    ? "border-slate-700 text-slate-300"
                                    : "border-slate-200 bg-white text-slate-600"
                              }`}
                            >
                              {opt}. {val}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= SUBMISSIONS MODAL ================= */}
      {showSubmissionsModal && selectedAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div
            className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl shadow-xl overflow-hidden ${modalBg}`}
          >
            <div className={`flex items-center justify-between px-6 py-4 border-b ${dividerCls}`}>
              <div>
                <h2 className="text-lg font-bold">Student Submissions</h2>
                <p className={`text-xs ${textSub}`}>
                  {selectedAssessment.title} • Pass Mark:{" "}
                  {selectedAssessment.passing_marks}/
                  {selectedAssessment.total_marks}
                </p>
              </div>
              <button
                onClick={() => setShowSubmissionsModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {loadingSubmissions ? (
                <div className="py-10 text-center">
                  <LoaderCircle className="mx-auto animate-spin text-sky-500" />
                </div>
              ) : submissions.length === 0 ? (
                <div className="py-10 text-center">
                  <Users size={32} className="mx-auto mb-2 text-slate-400" />
                  <p className={`text-sm font-medium ${textHead}`}>
                    No submissions yet
                  </p>
                  <p className={`text-xs mt-1 ${textSub}`}>
                    Students who attempt this assessment will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead
                      className={`text-xs uppercase font-semibold border-b ${dividerCls} ${textSub}`}
                    >
                      <tr>
                        <th className="py-2.5 px-3">Student</th>
                        <th className="py-2.5 px-3">Score</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Completed</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${dividerCls}`}>
                      {submissions.map((sub) => {
                        const passed =
                          sub.status === "completed" &&
                          Number(sub.score) >= Number(sub.passing_marks);
                        return (
                          <tr key={sub.id}>
                            <td className="py-3 px-3">
                              <p className={`font-semibold ${textHead}`}>
                                {sub.student_name}
                              </p>
                              <p className={`text-xs ${textSub}`}>
                                {sub.student_email}
                              </p>
                            </td>
                            <td className="py-3 px-3 font-semibold text-sky-500">
                              {sub.status === "completed"
                                ? `${sub.score} / ${sub.total_marks}`
                                : "In Progress"}
                            </td>
                            <td className="py-3 px-3">
                              {sub.status !== "completed" ? (
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-500">
                                  In Progress
                                </span>
                              ) : passed ? (
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-500">
                                  Passed
                                </span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-500">
                                  Failed
                                </span>
                              )}
                            </td>
                            <td className={`py-3 px-3 text-xs ${textSub}`}>
                              {sub.completed_at
                                ? new Date(sub.completed_at).toLocaleString()
                                : "—"}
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
        </div>
      )}
    </div>
  );
}
