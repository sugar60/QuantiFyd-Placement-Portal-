import { useEffect, useState } from "react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

import {
  Users,
  Mail,
  LoaderCircle,
  Plus,
  X,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";

export default function Students() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");

  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPassword, setStudentPassword] = useState("");
  const [addingStudent, setAddingStudent] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");

  const [updatingStudent, setUpdatingStudent] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(false);

  // Filter students
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    return (
      student.name?.toLowerCase().includes(searchText) ||
      student.email?.toLowerCase().includes(searchText) ||
      String(student.id).includes(searchText)
    );
  });

  // Theme-aware styles
  const modalClass = `w-full max-w-md rounded-2xl shadow-xl border ${
    isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
  }`;

  const modalHeaderClass = `flex items-center justify-between px-6 py-4 border-b ${
    isDark ? "border-slate-700" : "border-slate-200"
  }`;

  const modalTitleClass = `text-lg font-semibold ${
    isDark ? "text-white" : "text-slate-800"
  }`;

  const modalDescriptionClass = `text-xs mt-1 ${
    isDark ? "text-slate-400" : "text-slate-400"
  }`;

  const labelClass = `text-sm font-medium ${
    isDark ? "text-slate-200" : "text-slate-700"
  }`;

  const inputClass = `w-full mt-2 px-4 py-2.5 rounded-xl border outline-none focus:ring-4 transition ${
    isDark
      ? "bg-slate-900 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
      : "bg-white border-slate-200 text-slate-900 focus:ring-blue-100"
  }`;

  const modalFooterClass = `flex justify-end gap-3 px-6 py-4 border-t ${
    isDark ? "border-slate-700" : "border-slate-200"
  }`;

  const cancelButtonClass = `px-4 py-2.5 rounded-xl text-sm font-medium transition ${
    isDark
      ? "text-slate-300 hover:bg-slate-700"
      : "text-slate-600 hover:bg-slate-100"
  }`;

  const pageTitleClass = `text-2xl font-bold ${
    isDark ? "text-white" : "text-slate-800"
  }`;

  const cardClass = `rounded-2xl border shadow-sm overflow-hidden transition-colors duration-300 ${
    isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
  }`;

  const cardHeaderClass = `px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
    isDark ? "border-slate-700" : "border-slate-200"
  }`;

  const studentNameClass = `font-medium ${
    isDark ? "text-slate-100" : "text-slate-800"
  }`;

  const mutedTextClass = `text-xs ${
    isDark ? "text-slate-400" : "text-slate-400"
  }`;

  // Open delete modal
  const openDeleteModal = (student) => {
    setStudentToDelete(student);
    setShowDeleteModal(true);
  };

  // Delete student
  const deleteStudent = async () => {
    if (!studentToDelete) return;

    try {
      setDeletingStudent(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/students/${studentToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete student");
      }

      setStudents((prev) =>
        prev.filter((student) => student.id !== studentToDelete.id),
      );

      setShowDeleteModal(false);
      setStudentToDelete(null);
    } catch (error) {
      console.log("Delete student error:", error);
    } finally {
      setDeletingStudent(false);
    }
  };

  // Open edit modal
  const openEditModal = (student) => {
    setEditingStudent(student);

    setEditName(student.name);
    setEditEmail(student.email);

    setShowEditModal(true);
  };

  // Update student
  const updateStudent = async () => {
    if (!editName.trim() || !editEmail.trim()) {
      return;
    }

    try {
      setUpdatingStudent(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/students/${editingStudent.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editName,
            email: editEmail,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update student");
      }

      setStudents((prev) =>
        prev.map((student) =>
          student.id === editingStudent.id
            ? {
                ...student,
                name: editName,
                email: editEmail,
              }
            : student,
        ),
      );

      setShowEditModal(false);
      setEditingStudent(null);
      setEditName("");
      setEditEmail("");
    } catch (error) {
      console.log("Update student error:", error);
    } finally {
      setUpdatingStudent(false);
    }
  };

  // Add student
  const addStudent = async () => {
    if (!studentName || !studentEmail || !studentPassword) {
      return;
    }

    try {
      setAddingStudent(true);

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/admin/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: studentName,
          email: studentEmail,
          password: studentPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create student");
      }

      setStudents((prev) => [...prev, data.student]);

      setStudentName("");
      setStudentEmail("");
      setStudentPassword("");

      setShowAddModal(false);
    } catch (error) {
      console.log("Add student error:", error);
    } finally {
      setAddingStudent(false);
    }
  };

  // Fetch students
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/admin/students",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch students");
        }

        setStudents(data.students || []);
      } catch (error) {
        console.log("Fetch students error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  return (
    <div className="space-y-6">
      {/* ================= ADD STUDENT MODAL ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className={modalClass}>
            {/* Modal Header */}
            <div className={modalHeaderClass}>
              <div>
                <h2 className={modalTitleClass}>Add Student</h2>

                <p className={modalDescriptionClass}>
                  Create a new student account.
                </p>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className={`p-2 rounded-lg transition ${
                  isDark ? "hover:bg-slate-700" : "hover:bg-slate-100"
                }`}
              >
                <X
                  size={18}
                  className={isDark ? "text-slate-300" : "text-slate-500"}
                />
              </button>
            </div>

            {/* Form */}
            <div className="p-6 space-y-4">
              <div>
                <label className={labelClass}>Name</label>

                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter student name"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Email</label>

                <input
                  type="email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="student@example.com"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Password</label>

                <input
                  type="password"
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                  placeholder="Enter temporary password"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Footer */}
            <div className={modalFooterClass}>
              <button
                onClick={() => setShowAddModal(false)}
                className={cancelButtonClass}
              >
                Cancel
              </button>

              <button
                onClick={addStudent}
                disabled={addingStudent}
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
              >
                {addingStudent ? "Adding..." : "Add Student"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= PAGE HEADER ================= */}
      <BackButton to="/admin" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={pageTitleClass}>Students</h1>

          <p className="text-sm text-slate-400 mt-1">
            View all registered students in the portal.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition shadow-sm"
        >
          <Plus size={18} />
          Add Student
        </button>
      </div>

      {/* ================= STUDENTS CARD ================= */}
      <div className={cardClass}>
        {/* Card Header */}
        <div className={cardHeaderClass}>
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark ? "bg-blue-500/15" : "bg-blue-50"
              }`}
            >
              <Users
                size={20}
                className={isDark ? "text-blue-400" : "text-blue-600"}
              />
            </div>

            <div>
              <h2 className={studentNameClass}>Registered Students</h2>

              <p className={mutedTextClass}>
                {filteredStudents.length} of {students.length} students
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none text-sm focus:ring-4 transition ${
                isDark
                  ? "bg-slate-900 border-slate-600 text-white  focus:ring-blue-500/20 "
                  : "bg-white border-slate-200 text-slate-900 focus:ring-blue-100"
              }`}
            />
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <LoaderCircle size={28} className="text-blue-500 animate-spin" />
          </div>
        ) : students.length === 0 ? (
          /* Empty state */
          <div className="text-center py-16">
            <Users size={40} className="mx-auto text-slate-400" />

            <p
              className={`mt-3 text-sm font-medium ${
                isDark ? "text-slate-200" : "text-slate-600"
              }`}
            >
              No students found
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Registered students will appear here.
            </p>
          </div>
        ) : filteredStudents.length === 0 ? (
          /* No search results */
          <div className="text-center py-16">
            <Search size={36} className="mx-auto text-slate-400" />

            <p
              className={`mt-3 text-sm font-medium ${
                isDark ? "text-slate-200" : "text-slate-600"
              }`}
            >
              No matching students
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Try searching with a different name, email, or ID.
            </p>
          </div>
        ) : (
          /* Students List */
          <div
            className={`divide-y ${
              isDark ? "divide-slate-700" : "divide-slate-100"
            }`}
          >
            {filteredStudents.map((student) => (
              <div
                key={student.id}
                className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition ${
                  isDark ? "hover:bg-slate-700/40" : "hover:bg-slate-50"
                }`}
              >
                {/* Student Info */}
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isDark ? "bg-blue-500/20" : "bg-blue-100"
                    }`}
                  >
                    <span
                      className={`text-sm font-semibold ${
                        isDark ? "text-blue-400" : "text-blue-600"
                      }`}
                    >
                      {student.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className={studentNameClass}>{student.name}</p>

                    <div className="flex items-center gap-1.5 mt-1">
                      <Mail size={13} className="text-slate-400 shrink-0" />

                      <p className="text-xs text-slate-400 break-all">
                        {student.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Student ID and Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-2">
                  <div className="hidden sm:block text-right mr-3">
                    <p className="text-xs text-slate-400">Student ID</p>

                    <p
                      className={`text-sm font-medium ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      #{student.id}
                    </p>
                  </div>

                  {/* Edit Button */}
                  <button
                    onClick={() => openEditModal(student)}
                    className={`p-2 rounded-lg transition ${
                      isDark
                        ? "text-blue-400 hover:bg-blue-500/15"
                        : "text-blue-600 hover:bg-blue-50"
                    }`}
                    title="Edit student"
                  >
                    <Pencil size={17} />
                  </button>

                  {/* ================= EDIT STUDENT MODAL ================= */}
                  {showEditModal && editingStudent && (
                    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                      <div className={modalClass}>
                        <div className={modalHeaderClass}>
                          <div>
                            <h2 className={modalTitleClass}>Edit Student</h2>

                            <p className={modalDescriptionClass}>
                              Update student account details.
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              setShowEditModal(false);
                              setEditingStudent(null);
                            }}
                            className={`p-2 rounded-lg transition ${
                              isDark
                                ? "hover:bg-slate-700"
                                : "hover:bg-slate-100"
                            }`}
                          >
                            <X
                              size={18}
                              className={
                                isDark ? "text-slate-300" : "text-slate-500"
                              }
                            />
                          </button>
                        </div>

                        <div className="p-6 space-y-4">
                          <div>
                            <label className={labelClass}>Name</label>

                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              required
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>Email</label>

                            <input
                              type="email"
                              value={editEmail}
                              onChange={(e) => setEditEmail(e.target.value)}
                              required
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div className={modalFooterClass}>
                          <button
                            onClick={() => {
                              setShowEditModal(false);
                              setEditingStudent(null);
                            }}
                            className={cancelButtonClass}
                          >
                            Cancel
                          </button>

                          <button
                            onClick={updateStudent}
                            disabled={
                              updatingStudent ||
                              !editName.trim() ||
                              !editEmail.trim()
                            }
                            className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {updatingStudent ? "Updating..." : "Update Student"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Delete Button */}
                  <button
                    onClick={() => openDeleteModal(student)}
                    className={`p-2 rounded-lg transition ${
                      isDark
                        ? "text-red-400 hover:bg-red-500/15"
                        : "text-red-500 hover:bg-red-50"
                    }`}
                    title="Delete student"
                  >
                    <Trash2 size={17} />
                  </button>

                  {/* ================= DELETE STUDENT MODAL ================= */}
                  {showDeleteModal && studentToDelete && (
                    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                      <div className={modalClass}>
                        <div className="p-6">
                          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                            <Trash2 size={26} className="text-red-600" />
                          </div>

                          <h2
                            className={`mt-4 text-lg font-semibold text-center ${
                              isDark ? "text-white" : "text-slate-800"
                            }`}
                          >
                            Delete Student
                          </h2>

                          <p
                            className={`mt-2 text-sm text-center ${
                              isDark ? "text-slate-300" : "text-slate-500"
                            }`}
                          >
                            Are you sure you want to delete
                            <span
                              className={`font-semibold ${
                                isDark ? "text-white" : "text-slate-700"
                              }`}
                            >
                              {" "}
                              {studentToDelete.name}
                            </span>
                            ?
                          </p>

                          <p className="mt-1 text-xs text-slate-400 text-center">
                            This action cannot be undone.
                          </p>
                        </div>

                        <div className={modalFooterClass}>
                          <button
                            onClick={() => {
                              setShowDeleteModal(false);
                              setStudentToDelete(null);
                            }}
                            className={cancelButtonClass}
                          >
                            Cancel
                          </button>

                          <button
                            onClick={deleteStudent}
                            disabled={deletingStudent}
                            className="px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50"
                          >
                            {deletingStudent ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
