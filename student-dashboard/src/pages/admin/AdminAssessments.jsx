import { useEffect, useState } from "react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

import {
  Search,
  Plus,
  FileQuestion,
  BookOpen,
  Award,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  CircleHelp,
  LoaderCircle,
} from "lucide-react";

export default function AdminAssessments() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // =========================
  // THEME CLASSES
  // =========================
  const pageText = isDark ? "text-slate-100" : "text-slate-800";
  const mutedText = isDark ? "text-slate-400" : "text-slate-400";

  const cardClass = isDark
    ? "bg-slate-900 border-slate-700"
    : "bg-white border-slate-200";

  const inputClass = isDark
    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:ring-blue-500/20 focus:border-blue-500"
    : "bg-white border-slate-200 text-slate-700 placeholder:text-slate-400 focus:ring-blue-100 focus:border-blue-300";

  const labelClass = isDark ? "text-slate-300" : "text-slate-600";

  const modalClass = isDark
    ? "bg-slate-900 border border-slate-700"
    : "bg-white";

  const dividerClass = isDark ? "border-slate-700" : "border-slate-200";

  const secondaryButtonClass = isDark
    ? "text-slate-300 hover:text-white hover:bg-slate-800"
    : "text-slate-600 hover:text-slate-800 hover:bg-slate-50";

  // =========================
  // DATA STATES
  // =========================
  const [assessments, setAssessments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // =========================
  // SEARCH / FILTER
  // =========================
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  // =========================
  // CREATE / EDIT ASSESSMENT
  // =========================
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState(null);
  const [savingAssessment, setSavingAssessment] = useState(false);

  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("quiz");
  const [totalMarks, setTotalMarks] = useState("100");
  const [passingMarks, setPassingMarks] = useState("40");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");

  // =========================
  // DELETE ASSESSMENT
  // =========================
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] = useState(null);
  const [deletingAssessment, setDeletingAssessment] = useState(false);

  // =========================
  // QUESTIONS
  // =========================
  const [showQuestionsModal, setShowQuestionsModal] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // =========================
  // ADD / EDIT QUESTION
  // =========================
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [savingQuestion, setSavingQuestion] = useState(false);

  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctOption, setCorrectOption] = useState("A");
  const [marks, setMarks] = useState("5");
  const [questionOrder, setQuestionOrder] = useState("1");

  // =========================
  // DELETE QUESTION
  // =========================
  const [showDeleteQuestionModal, setShowDeleteQuestionModal] = useState(false);

  const [questionToDelete, setQuestionToDelete] = useState(null);
  const [deletingQuestion, setDeletingQuestion] = useState(false);

  // =========================
  // FETCH ASSESSMENTS
  // =========================
  const fetchAssessments = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/admin/assessments",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch assessments");
      }

      const data = await response.json();
      setAssessments(data.assessments || []);
    } catch (error) {
      console.log("Fetch assessments error:", error);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // FETCH COURSES
  // =========================
  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/admin/courses", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch courses");
      }

      const data = await response.json();
      setCourses(data.courses || []);
    } catch (error) {
      console.log("Fetch courses error:", error);
    }
  };

  useEffect(() => {
    fetchAssessments();
    fetchCourses();
  }, []);

  // =========================
  // RESET ASSESSMENT FORM
  // =========================
  const resetAssessmentForm = () => {
    setCourseId("");
    setTitle("");
    setType("quiz");
    setTotalMarks("100");
    setPassingMarks("40");
    setDueDate("");
    setDescription("");
    setEditingAssessment(null);
  };

  // =========================
  // OPEN CREATE MODAL
  // =========================
  const openCreateAssessment = () => {
    resetAssessmentForm();
    setShowAssessmentModal(true);
  };

  // =========================
  // OPEN EDIT MODAL
  // =========================
  const openEditAssessment = (assessment) => {
    setEditingAssessment(assessment);
    setCourseId(String(assessment.course_id));
    setTitle(assessment.title);
    setType(assessment.type);
    setTotalMarks(String(assessment.total_marks));
    setPassingMarks(String(assessment.passing_marks));

    setDueDate(assessment.due_date ? assessment.due_date.split("T")[0] : "");

    setDescription(assessment.description || "");
    setShowAssessmentModal(true);
  };

  // =========================
  // SAVE ASSESSMENT
  // =========================
  const saveAssessment = async () => {
    if (!courseId || !title.trim() || !type || !totalMarks || !passingMarks) {
      return;
    }

    if (
      Number(totalMarks) <= 0 ||
      Number(passingMarks) < 0 ||
      Number(passingMarks) > Number(totalMarks)
    ) {
      alert(
        "Total marks must be greater than zero, and passing marks must be between zero and total marks.",
      );
      return;
    }

    try {
      setSavingAssessment(true);

      const token = localStorage.getItem("token");

      const body = {
        courseId: Number(courseId),
        title: title.trim(),
        type,
        description: description.trim(),
        totalMarks: Number(totalMarks),
        passingMarks: Number(passingMarks),
        dueDate: dueDate || null,
      };

      const url = editingAssessment
        ? `http://localhost:5000/api/admin/assessments/${editingAssessment.id}`
        : "http://localhost:5000/api/admin/assessments";

      const method = editingAssessment ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save assessment");
      }

      setShowAssessmentModal(false);
      resetAssessmentForm();

      await fetchAssessments();
    } catch (error) {
      console.log("Save assessment error:", error);
      alert(error.message || "Failed to save assessment.");
    } finally {
      setSavingAssessment(false);
    }
  };

  // =========================
  // DELETE ASSESSMENT
  // =========================
  const openDeleteAssessment = (assessment) => {
    setAssessmentToDelete(assessment);
    setShowDeleteModal(true);
  };

  const deleteAssessment = async () => {
    if (!assessmentToDelete) return;

    try {
      setDeletingAssessment(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/assessments/${assessmentToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete assessment");
      }

      setAssessments((prev) =>
        prev.filter((item) => item.id !== assessmentToDelete.id),
      );

      setShowDeleteModal(false);
      setAssessmentToDelete(null);
    } catch (error) {
      console.log("Delete assessment error:", error);
      alert(error.message || "Failed to delete assessment.");
    } finally {
      setDeletingAssessment(false);
    }
  };

  // =========================
  // FETCH QUESTIONS
  // =========================
  const fetchQuestions = async (assessmentId) => {
    try {
      setLoadingQuestions(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/assessments/${assessmentId}/questions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch questions");
      }

      const data = await response.json();
      setQuestions(data.questions || []);
    } catch (error) {
      console.log("Fetch questions error:", error);
      alert(error.message || "Failed to fetch questions.");
    } finally {
      setLoadingQuestions(false);
    }
  };

  // =========================
  // OPEN QUESTIONS
  // =========================
  const openQuestions = async (assessment) => {
    setSelectedAssessment(assessment);
    setQuestions([]);
    setShowQuestionsModal(true);
    setShowQuestionForm(false);
    setEditingQuestion(null);

    await fetchQuestions(assessment.id);
  };

  // =========================
  // RESET QUESTION FORM
  // =========================
  const resetQuestionForm = () => {
    setQuestionText("");
    setOptionA("");
    setOptionB("");
    setOptionC("");
    setOptionD("");
    setCorrectOption("A");
    setMarks("5");
    setQuestionOrder(String(questions.length + 1));
    setEditingQuestion(null);
  };

  // =========================
  // OPEN ADD QUESTION
  // =========================
  const openAddQuestion = () => {
    resetQuestionForm();
    setShowQuestionForm(true);
  };

  // =========================
  // OPEN EDIT QUESTION
  // =========================
  const openEditQuestion = (question) => {
    setEditingQuestion(question);
    setQuestionText(question.question_text);
    setOptionA(question.option_a);
    setOptionB(question.option_b);
    setOptionC(question.option_c);
    setOptionD(question.option_d);
    setCorrectOption(question.correct_option);
    setMarks(String(question.marks));
    setQuestionOrder(String(question.question_order));
    setShowQuestionForm(true);
  };

  // =========================
  // SAVE QUESTION
  // =========================
  const saveQuestion = async () => {
    if (
      !questionText.trim() ||
      !optionA.trim() ||
      !optionB.trim() ||
      !optionC.trim() ||
      !optionD.trim() ||
      !marks ||
      !questionOrder
    ) {
      return;
    }

    if (Number(marks) <= 0 || Number(questionOrder) <= 0) {
      alert("Marks and question order must be greater than zero.");
      return;
    }

    try {
      setSavingQuestion(true);

      const token = localStorage.getItem("token");

      const body = {
        questionText: questionText.trim(),
        optionA: optionA.trim(),
        optionB: optionB.trim(),
        optionC: optionC.trim(),
        optionD: optionD.trim(),
        correctOption,
        marks: Number(marks),
        questionOrder: Number(questionOrder),
      };

      let url;
      let method;

      if (editingQuestion) {
        url = `http://localhost:5000/api/admin/questions/${editingQuestion.id}`;
        method = "PUT";
      } else {
        url = `http://localhost:5000/api/admin/assessments/${selectedAssessment.id}/questions`;
        method = "POST";
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save question");
      }

      setShowQuestionForm(false);
      resetQuestionForm();

      await fetchQuestions(selectedAssessment.id);
    } catch (error) {
      console.log("Save question error:", error);
      alert(error.message || "Failed to save question.");
    } finally {
      setSavingQuestion(false);
    }
  };

  // =========================
  // DELETE QUESTION
  // =========================
  const openDeleteQuestion = (question) => {
    setQuestionToDelete(question);
    setShowDeleteQuestionModal(true);
  };

  const deleteQuestion = async () => {
    if (!questionToDelete) return;

    try {
      setDeletingQuestion(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/questions/${questionToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete question");
      }

      setQuestions((prev) =>
        prev.filter((question) => question.id !== questionToDelete.id),
      );

      setShowDeleteQuestionModal(false);
      setQuestionToDelete(null);
    } catch (error) {
      console.log("Delete question error:", error);
      alert(error.message || "Failed to delete question.");
    } finally {
      setDeletingQuestion(false);
    }
  };

  // =========================
  // FILTER ASSESSMENTS
  // =========================
  const filteredAssessments = assessments.filter((assessment) => {
    const matchesSearch =
      assessment.title?.toLowerCase().includes(search.toLowerCase()) ||
      assessment.course_title?.toLowerCase().includes(search.toLowerCase()) ||
      assessment.description?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      activeFilter === "all" || assessment.type === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // =========================
  // TYPE LABEL
  // =========================
  const getTypeLabel = (type) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  // =========================
  // REUSABLE INPUT CLASSES
  // =========================
  const formInputClass = `mt-2 w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-4 transition ${inputClass}`;

  // =========================
  // RENDER
  // =========================
  return (
    <div className="space-y-7">
      <BackButton to="/admin" />

      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${pageText}`}>Assessments</h1>

          <p className={`text-sm mt-1 ${mutedText}`}>
            Manage quizzes, tests, assignments, and questions for courses.
          </p>
        </div>

        <button
          onClick={openCreateAssessment}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-sm font-semibold shadow-sm transition"
        >
          <Plus size={18} />
          Create Assessment
        </button>
      </div>

      {/* SEARCH + FILTER */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search by title, course, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full border rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:ring-4 transition ${inputClass}`}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {["all", "quiz", "practical", "assignment", "final"].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium border whitespace-nowrap transition ${
                activeFilter === filter
                  ? isDark
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-900 text-white border-slate-900"
                  : isDark
                    ? "bg-slate-800 text-slate-300 border-slate-700 hover:border-blue-500 hover:text-blue-400"
                    : "bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600"
              }`}
            >
              {getTypeLabel(filter)}
            </button>
          ))}
        </div>
      </div>

      {/* ASSESSMENT LIST */}
      <div
        className={`rounded-2xl border shadow-sm overflow-hidden ${cardClass}`}
      >
        <div className={`px-6 py-5 border-b ${dividerClass}`}>
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark ? "bg-blue-500/10" : "bg-blue-50"
              }`}
            >
              <FileQuestion size={20} className="text-blue-500" />
            </div>

            <div>
              <h2 className={`font-semibold ${pageText}`}>All Assessments</h2>

              <p className={`text-xs mt-0.5 ${mutedText}`}>
                {filteredAssessments.length} assessment
                {filteredAssessments.length !== 1 ? "s" : ""} found
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-14 flex flex-col items-center justify-center text-slate-400">
            <LoaderCircle size={28} className="animate-spin text-blue-500" />
            <p className="text-sm mt-3">Loading assessments...</p>
          </div>
        ) : filteredAssessments.length === 0 ? (
          <div className="py-14 text-center flex flex-col items-center justify-center gap-2">
            <FileQuestion
              size={42}
              className={isDark ? "text-slate-600" : "text-slate-300"}
            />

            <p
              className={`mt-3 font-medium ${
                isDark ? "text-slate-300" : "text-slate-500"
              }`}
            >
              No assessments found
            </p>

            <p className={`text-xs mt-1 ${mutedText}`}>
              Try changing your search or filter.
            </p>

            <button
              onClick={openCreateAssessment}
              className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition mt-4 border ${
                isDark
                  ? "bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border-blue-500/30"
                  : "bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-200"
              }`}
            >
              <Plus size={18} />
              Create Assessment
            </button>
          </div>
        ) : (
          <div>
            {filteredAssessments.map((assessment) => (
              <div
                key={assessment.id}
                className={`px-4 sm:px-6 py-5 border-b last:border-0 transition ${
                  isDark
                    ? "border-slate-800 hover:bg-slate-800/50"
                    : "border-slate-100 hover:bg-slate-50/60"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold uppercase ${
                          isDark
                            ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                            : "border-blue-200 bg-blue-50 text-blue-600"
                        }`}
                      >
                        {assessment.type}
                      </span>

                      <h3
                        className={`text-base font-semibold wrap-break-word ${pageText}`}
                      >
                        {assessment.title}
                      </h3>
                    </div>

                    <div
                      className={`flex flex-wrap items-center gap-4 mt-2 text-xs ${mutedText}`}
                    >
                      <span className="flex items-center gap-1.5">
                        <BookOpen size={14} />
                        {assessment.course_title}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Award size={14} />
                        Total: {assessment.total_marks} marks (Pass:{" "}
                        {assessment.passing_marks})
                      </span>

                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        Due:{" "}
                        {assessment.due_date
                          ? new Date(assessment.due_date).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : "No due date"}
                      </span>
                    </div>

                    {assessment.description && (
                      <p className={`text-xs mt-2 ${mutedText}`}>
                        {assessment.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <button
                      onClick={() => openQuestions(assessment)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                        isDark
                          ? "bg-slate-800 hover:bg-blue-500/10 text-slate-300 hover:text-blue-400"
                          : "bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600"
                      }`}
                    >
                      <CircleHelp size={15} />
                      Questions
                    </button>

                    <button
                      onClick={() => openEditAssessment(assessment)}
                      aria-label="Edit assessment"
                      className={`p-2 rounded-lg transition ${
                        isDark
                          ? "text-blue-400 hover:bg-blue-500/10"
                          : "text-blue-600 hover:bg-blue-50"
                      }`}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => openDeleteAssessment(assessment)}
                      aria-label="Delete assessment"
                      className={`p-2 rounded-lg transition ${
                        isDark
                          ? "text-red-400 hover:bg-red-500/10"
                          : "text-red-500 hover:bg-red-50"
                      }`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE / EDIT ASSESSMENT MODAL */}
      {showAssessmentModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div
            className={`w-full max-w-xl max-h-[90vh] rounded-2xl shadow-2xl overflow-y-auto ${modalClass}`}
          >
            <div
              className={`px-6 py-5 border-b flex items-start justify-between ${dividerClass}`}
            >
              <div>
                <h2 className={`text-lg font-bold ${pageText}`}>
                  {editingAssessment ? "Edit Assessment" : "Create Assessment"}
                </h2>

                <p className={`text-xs mt-1 ${mutedText}`}>
                  {editingAssessment
                    ? "Update assessment parameters and instructions."
                    : "Add a new assessment or quiz for students."}
                </p>
              </div>

              <button
                onClick={() => {
                  setShowAssessmentModal(false);
                  resetAssessmentForm();
                }}
                aria-label="Close assessment form"
                className={`p-1.5 transition ${secondaryButtonClass}`}
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className={`text-xs font-medium ${labelClass}`}>
                  Select Course <span className="text-red-500">*</span>
                </label>

                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className={formInputClass}
                >
                  <option value="">Select course</option>

                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`text-xs font-medium ${labelClass}`}>
                  Assessment Title <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Midterm Quiz - React Fundamentals"
                  className={formInputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={`text-xs font-medium ${labelClass}`}>
                    Type <span className="text-red-500">*</span>
                  </label>

                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className={formInputClass}
                  >
                    <option value="quiz">Quiz</option>
                    <option value="practical">Practical</option>
                    <option value="assignment">Assignment</option>
                    <option value="final">Final</option>
                  </select>
                </div>

                <div>
                  <label className={`text-xs font-medium ${labelClass}`}>
                    Total Marks <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    className={formInputClass}
                  />
                </div>

                <div>
                  <label className={`text-xs font-medium ${labelClass}`}>
                    Passing Marks <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={passingMarks}
                    onChange={(e) => setPassingMarks(e.target.value)}
                    className={formInputClass}
                  />
                </div>
              </div>

              <div>
                <label className={`text-xs font-medium ${labelClass}`}>
                  Due Date
                </label>

                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={formInputClass}
                />
              </div>

              <div>
                <label className={`text-xs font-medium ${labelClass}`}>
                  Description
                </label>

                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide instructions or background for the assessment..."
                  className={`${formInputClass} resize-none`}
                />
              </div>
            </div>

            <div
              className={`px-6 py-4 border-t flex justify-end gap-3 ${dividerClass}`}
            >
              <button
                onClick={() => {
                  setShowAssessmentModal(false);
                  resetAssessmentForm();
                }}
                className={`px-4 py-2.5 text-sm font-medium rounded-lg ${secondaryButtonClass}`}
              >
                Cancel
              </button>

              <button
                onClick={saveAssessment}
                disabled={
                  savingAssessment ||
                  !courseId ||
                  !title.trim() ||
                  !totalMarks ||
                  !passingMarks
                }
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-xl text-sm font-semibold transition"
              >
                {savingAssessment && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}

                {editingAssessment ? "Update Assessment" : "Create Assessment"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUESTIONS MODAL */}
      {showQuestionsModal && selectedAssessment && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
          <div
            className={`w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col ${modalClass}`}
          >
            <div
              className={`px-4 sm:px-6 py-5 border-b flex items-start justify-between shrink-0 ${dividerClass}`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isDark ? "bg-blue-500/10" : "bg-blue-50"
                  }`}
                >
                  <CircleHelp size={21} className="text-blue-500" />
                </div>

                <div className="min-w-0">
                  <h2
                    className={`text-lg font-bold wrap-break-word ${pageText}`}
                  >
                    {selectedAssessment.title} — Questions
                  </h2>

                  <p className={`text-xs mt-1 ${mutedText}`}>
                    Manage quiz questions and options.
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowQuestionsModal(false);
                  setShowQuestionForm(false);
                }}
                aria-label="Close questions"
                className={`p-1.5 transition ${secondaryButtonClass}`}
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-5">
              {/* QUESTION FORM */}
              {showQuestionForm && (
                <div
                  className={`border rounded-xl p-4 sm:p-5 mb-5 ${
                    isDark
                      ? "border-blue-500/30 bg-blue-500/5"
                      : "border-blue-200 bg-blue-50/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <h3
                      className={`font-semibold ${
                        isDark ? "text-blue-400" : "text-blue-700"
                      }`}
                    >
                      {editingQuestion ? "Edit Question" : "New Question"}
                    </h3>

                    <button
                      onClick={() => {
                        setShowQuestionForm(false);
                        resetQuestionForm();
                      }}
                      className={`text-xs ${mutedText} hover:text-blue-500`}
                    >
                      Cancel
                    </button>
                  </div>

                  <div>
                    <label className={`text-xs font-medium ${labelClass}`}>
                      Question Text <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      rows="2"
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      placeholder="Enter the question here..."
                      className={`${formInputClass} resize-none`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className={`text-xs font-medium ${labelClass}`}>
                        Option A *
                      </label>

                      <input
                        value={optionA}
                        onChange={(e) => setOptionA(e.target.value)}
                        className={formInputClass}
                      />
                    </div>

                    <div>
                      <label className={`text-xs font-medium ${labelClass}`}>
                        Option B *
                      </label>

                      <input
                        value={optionB}
                        onChange={(e) => setOptionB(e.target.value)}
                        className={formInputClass}
                      />
                    </div>

                    <div>
                      <label className={`text-xs font-medium ${labelClass}`}>
                        Option C *
                      </label>

                      <input
                        value={optionC}
                        onChange={(e) => setOptionC(e.target.value)}
                        className={formInputClass}
                      />
                    </div>

                    <div>
                      <label className={`text-xs font-medium ${labelClass}`}>
                        Option D *
                      </label>

                      <input
                        value={optionD}
                        onChange={(e) => setOptionD(e.target.value)}
                        className={formInputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                    <div>
                      <label className={`text-xs font-medium ${labelClass}`}>
                        Correct Option *
                      </label>

                      <select
                        value={correctOption}
                        onChange={(e) => setCorrectOption(e.target.value)}
                        className={formInputClass}
                      >
                        <option value="A">Option A</option>
                        <option value="B">Option B</option>
                        <option value="C">Option C</option>
                        <option value="D">Option D</option>
                      </select>
                    </div>

                    <div>
                      <label className={`text-xs font-medium ${labelClass}`}>
                        Marks *
                      </label>

                      <input
                        type="number"
                        min="1"
                        value={marks}
                        onChange={(e) => setMarks(e.target.value)}
                        className={formInputClass}
                      />
                    </div>

                    <div>
                      <label className={`text-xs font-medium ${labelClass}`}>
                        Question Order *
                      </label>

                      <input
                        type="number"
                        min="1"
                        value={questionOrder}
                        onChange={(e) => setQuestionOrder(e.target.value)}
                        className={formInputClass}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end mt-5">
                    <button
                      onClick={saveQuestion}
                      disabled={
                        savingQuestion ||
                        !questionText.trim() ||
                        !optionA.trim() ||
                        !optionB.trim() ||
                        !optionC.trim() ||
                        !optionD.trim() ||
                        !marks ||
                        !questionOrder
                      }
                      className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-xl text-sm font-semibold transition"
                    >
                      {savingQuestion && (
                        <LoaderCircle size={16} className="animate-spin" />
                      )}

                      {editingQuestion ? "Update Question" : "Save Question"}
                    </button>
                  </div>
                </div>
              )}

              {/* QUESTIONS HEADING */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h3 className={`font-semibold ${pageText}`}>
                  Questions List ({questions.length})
                </h3>

                {!showQuestionForm && (
                  <button
                    onClick={openAddQuestion}
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition"
                  >
                    <Plus size={17} />
                    Add Question
                  </button>
                )}
              </div>

              {/* LOADING / EMPTY / QUESTIONS */}
              {loadingQuestions ? (
                <div className="py-12 flex justify-center">
                  <LoaderCircle
                    size={28}
                    className="animate-spin text-blue-500"
                  />
                </div>
              ) : questions.length === 0 ? (
                <div
                  className={`py-12 text-center border border-dashed rounded-xl ${
                    isDark ? "border-slate-700" : "border-slate-200"
                  }`}
                >
                  <CircleHelp
                    size={38}
                    className={`mx-auto ${
                      isDark ? "text-slate-600" : "text-slate-300"
                    }`}
                  />

                  <p
                    className={`text-sm font-medium mt-3 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    No questions added yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {questions.map((question, index) => (
                    <div
                      key={question.id}
                      className={`border rounded-xl p-4 ${
                        isDark ? "border-slate-700" : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                              isDark ? "bg-slate-800" : "bg-slate-100"
                            }`}
                          >
                            <span
                              className={`text-xs font-semibold ${
                                isDark ? "text-slate-300" : "text-slate-600"
                              }`}
                            >
                              {index + 1}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <p className={`text-sm font-medium ${pageText}`}>
                              {question.question_text}
                            </p>

                            <p className={`text-xs mt-1 ${mutedText}`}>
                              {question.marks} marks
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => openEditQuestion(question)}
                            aria-label="Edit question"
                            className={`p-1.5 rounded-lg ${
                              isDark
                                ? "text-blue-400 hover:bg-blue-500/10"
                                : "text-blue-600 hover:bg-blue-50"
                            }`}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => openDeleteQuestion(question)}
                            aria-label="Delete question"
                            className={`p-1.5 rounded-lg ${
                              isDark
                                ? "text-red-400 hover:bg-red-500/10"
                                : "text-red-500 hover:bg-red-50"
                            }`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                        {[
                          ["A", question.option_a],
                          ["B", question.option_b],
                          ["C", question.option_c],
                          ["D", question.option_d],
                        ].map(([letter, text]) => {
                          const isCorrect = question.correct_option === letter;

                          return (
                            <div
                              key={letter}
                              className={`px-3 py-2 rounded-lg border text-xs ${
                                isCorrect
                                  ? isDark
                                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                                    : "border-emerald-300 bg-emerald-50 text-emerald-700"
                                  : isDark
                                    ? "border-slate-700 text-slate-300"
                                    : "border-slate-200 text-slate-600"
                              }`}
                            >
                              <span className="font-semibold mr-2">
                                {letter}.
                              </span>
                              {text}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              className={`px-6 py-4 border-t flex justify-end shrink-0 ${dividerClass}`}
            >
              <button
                onClick={() => {
                  setShowQuestionsModal(false);
                  setShowQuestionForm(false);
                }}
                className={`px-4 py-2 text-sm font-medium rounded-lg ${secondaryButtonClass}`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE ASSESSMENT MODAL */}
      {showDeleteModal && assessmentToDelete && (
        <div className="fixed inset-0 z-60 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl shadow-2xl p-6 ${modalClass}`}
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                isDark ? "bg-red-500/10" : "bg-red-50"
              }`}
            >
              <Trash2 size={21} className="text-red-500" />
            </div>

            <h2 className={`text-lg font-bold mt-4 ${pageText}`}>
              Delete Assessment?
            </h2>

            <p className={`text-sm mt-2 leading-relaxed ${mutedText}`}>
              Are you sure you want to delete{" "}
              <span className={`font-semibold ${pageText}`}>
                {assessmentToDelete.title}
              </span>
              ? This will also delete its questions and student assessment
              records.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setAssessmentToDelete(null);
                }}
                className={`px-4 py-2.5 text-sm font-medium rounded-lg ${secondaryButtonClass}`}
              >
                Cancel
              </button>

              <button
                onClick={deleteAssessment}
                disabled={deletingAssessment}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded-xl text-sm font-semibold"
              >
                {deletingAssessment && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE QUESTION MODAL */}
      {showDeleteQuestionModal && questionToDelete && (
        <div className="fixed inset-0 z-70 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl shadow-2xl p-6 ${modalClass}`}
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                isDark ? "bg-red-500/10" : "bg-red-50"
              }`}
            >
              <Trash2 size={21} className="text-red-500" />
            </div>

            <h2 className={`text-lg font-bold mt-4 ${pageText}`}>
              Delete Question?
            </h2>

            <p className={`text-sm mt-2 ${mutedText}`}>
              Are you sure you want to delete this question?
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowDeleteQuestionModal(false);
                  setQuestionToDelete(null);
                }}
                className={`px-4 py-2.5 text-sm font-medium rounded-lg ${secondaryButtonClass}`}
              >
                Cancel
              </button>

              <button
                onClick={deleteQuestion}
                disabled={deletingQuestion}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded-xl text-sm font-semibold"
              >
                {deletingQuestion && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
