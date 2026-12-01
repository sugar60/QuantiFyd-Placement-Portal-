import { useEffect, useState } from "react";
import {
  Users,
  Mail,
  LoaderCircle,
  Search,
  Plus,
  X,
  Pencil,
  Trash2,
} from "lucide-react";

import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function Faculty() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Add faculty
  const [showAddModal, setShowAddModal] = useState(false);
  const [facultyName, setFacultyName] = useState("");
  const [facultyEmail, setFacultyEmail] = useState("");
  const [facultyPassword, setFacultyPassword] = useState("");
  const [addingFaculty, setAddingFaculty] = useState(false);

  // Edit faculty
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");

  const [updatingFaculty, setUpdatingFaculty] = useState(false);

  // Delete faculty
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [facultyToDelete, setFacultyToDelete] = useState(null);
  const [deletingFaculty, setDeletingFaculty] = useState(false);

  // Error messages
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  // Theme classes
  const titleClass = isDark ? "text-white" : "text-slate-800";
  const descriptionClass = isDark ? "text-slate-400" : "text-slate-400";
  const mutedTextClass = isDark ? "text-slate-300" : "text-slate-600";

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200";

  const borderClass = isDark ? "border-slate-700" : "border-slate-200";

  const inputClass = isDark
    ? "bg-slate-900 border-slate-600 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
    : "bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-100";

  const labelClass = isDark ? "text-slate-200" : "text-slate-700";

  const modalClass = isDark
    ? "bg-slate-800 border border-slate-700"
    : "bg-white border border-slate-100";

  const secondaryButtonClass = isDark
    ? "text-slate-300 hover:bg-slate-700"
    : "text-slate-600 hover:bg-slate-100";

  const rowHoverClass = isDark ? "hover:bg-slate-700/50" : "hover:bg-slate-50";

  // Fetch faculty
  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        setError("");

        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/admin/faculty",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch faculty.");
        }

        setFaculty(data.faculty || []);
      } catch (error) {
        console.error("Fetch faculty error:", error);
        setError(error.message || "Unable to load faculty.");
      } finally {
        setLoading(false);
      }
    };

    fetchFaculty();
  }, []);

  // Search faculty
  const filteredFaculty = faculty.filter((member) => {
    const searchText = search.toLowerCase();

    return (
      member.name?.toLowerCase().includes(searchText) ||
      member.email?.toLowerCase().includes(searchText) ||
      String(member.id).includes(searchText)
    );
  });

  // Reset add form
  const resetAddForm = () => {
    setFacultyName("");
    setFacultyEmail("");
    setFacultyPassword("");
    setActionError("");
  };

  // Add faculty
  const addFaculty = async () => {
    if (
      !facultyName.trim() ||
      !facultyEmail.trim() ||
      !facultyPassword.trim()
    ) {
      setActionError("Please fill in all fields.");
      return;
    }

    try {
      setAddingFaculty(true);
      setActionError("");

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/admin/faculty", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: facultyName.trim(),
          email: facultyEmail.trim(),
          password: facultyPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create faculty.");
      }

      if (data.faculty) {
        setFaculty((prev) => [...prev, data.faculty]);
      }

      resetAddForm();
      setShowAddModal(false);
    } catch (error) {
      console.error("Add faculty error:", error);
      setActionError(error.message || "Unable to add faculty.");
    } finally {
      setAddingFaculty(false);
    }
  };

  // Open edit modal
  const openEditModal = (member) => {
    setEditingFaculty(member);
    setEditName(member.name || "");
    setEditEmail(member.email || "");
    setActionError("");
    setShowEditModal(true);
  };

  // Update faculty
  const updateFaculty = async () => {
    if (!editName.trim() || !editEmail.trim()) {
      setActionError("Name and email are required.");
      return;
    }

    if (!editingFaculty) return;

    try {
      setUpdatingFaculty(true);
      setActionError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/faculty/${editingFaculty.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editName.trim(),
            email: editEmail.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update faculty.");
      }

      setFaculty((prev) =>
        prev.map((member) =>
          member.id === editingFaculty.id
            ? {
                ...member,
                ...(data.faculty || {}),
                name: editName.trim(),
                email: editEmail.trim(),
              }
            : member,
        ),
      );

      setShowEditModal(false);
      setEditingFaculty(null);
      setEditName("");
      setEditEmail("");
      setActionError("");
    } catch (error) {
      console.error("Update faculty error:", error);
      setActionError(error.message || "Unable to update faculty.");
    } finally {
      setUpdatingFaculty(false);
    }
  };

  // Open delete modal
  const openDeleteModal = (member) => {
    setFacultyToDelete(member);
    setActionError("");
    setShowDeleteModal(true);
  };

  // Delete faculty
  const deleteFaculty = async () => {
    if (!facultyToDelete) return;

    try {
      setDeletingFaculty(true);
      setActionError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/admin/faculty/${facultyToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete faculty.");
      }

      setFaculty((prev) =>
        prev.filter((member) => member.id !== facultyToDelete.id),
      );

      setShowDeleteModal(false);
      setFacultyToDelete(null);
      setActionError("");
    } catch (error) {
      console.error("Delete faculty error:", error);
      setActionError(error.message || "Unable to delete faculty.");
    } finally {
      setDeletingFaculty(false);
    }
  };

  // Shared modal input
  const renderInput = ({
    label,
    type = "text",
    value,
    onChange,
    placeholder,
    required = false,
  }) => (
    <div>
      <label className={`text-sm font-medium ${labelClass}`}>
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`w-full mt-2 px-4 py-2.5 rounded-xl border outline-none focus:ring-4 transition ${inputClass}`}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* ================= ADD MODAL ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${modalClass}`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${borderClass}`}
            >
              <div>
                <h2 className={`text-lg font-semibold ${titleClass}`}>
                  Add Faculty
                </h2>

                <p className={`text-xs mt-1 ${descriptionClass}`}>
                  Create a new faculty account.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  setActionError("");
                }}
                className={`p-2 rounded-lg transition ${secondaryButtonClass}`}
                aria-label="Close add faculty modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addFaculty();
              }}
              className="p-6 space-y-4"
            >
              {renderInput({
                label: "Name",
                value: facultyName,
                onChange: (e) => setFacultyName(e.target.value),
                placeholder: "Enter faculty name",
                required: true,
              })}

              {renderInput({
                label: "Email",
                type: "email",
                value: facultyEmail,
                onChange: (e) => setFacultyEmail(e.target.value),
                placeholder: "faculty@example.com",
                required: true,
              })}

              {renderInput({
                label: "Password",
                type: "password",
                value: facultyPassword,
                onChange: (e) => setFacultyPassword(e.target.value),
                placeholder: "Enter temporary password",
                required: true,
              })}

              {actionError && (
                <p className="text-sm text-red-500">{actionError}</p>
              )}

              {/* Footer */}
              <div
                className={`flex justify-end gap-3 pt-4 border-t ${borderClass}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setActionError("");
                  }}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition ${secondaryButtonClass}`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    addingFaculty ||
                    !facultyName.trim() ||
                    !facultyEmail.trim() ||
                    !facultyPassword.trim()
                  }
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {addingFaculty && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {addingFaculty ? "Adding..." : "Add Faculty"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT MODAL ================= */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${modalClass}`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${borderClass}`}
            >
              <div>
                <h2 className={`text-lg font-semibold ${titleClass}`}>
                  Edit Faculty
                </h2>

                <p className={`text-xs mt-1 ${descriptionClass}`}>
                  Update faculty account details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false);
                  setActionError("");
                }}
                className={`p-2 rounded-lg transition ${secondaryButtonClass}`}
                aria-label="Close edit faculty modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateFaculty();
              }}
              className="p-6 space-y-4"
            >
              {renderInput({
                label: "Name",
                value: editName,
                onChange: (e) => setEditName(e.target.value),
                placeholder: "Enter faculty name",
                required: true,
              })}

              {renderInput({
                label: "Email",
                type: "email",
                value: editEmail,
                onChange: (e) => setEditEmail(e.target.value),
                placeholder: "Enter faculty email",
                required: true,
              })}

              {actionError && (
                <p className="text-sm text-red-500">{actionError}</p>
              )}

              {/* Footer */}
              <div
                className={`flex justify-end gap-3 pt-4 border-t ${borderClass}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setActionError("");
                  }}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition ${secondaryButtonClass}`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    updatingFaculty || !editName.trim() || !editEmail.trim()
                  }
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {updatingFaculty && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {updatingFaculty ? "Updating..." : "Update Faculty"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE MODAL ================= */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${modalClass}`}
          >
            <div className="p-6">
              <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
                <Trash2 size={26} className="text-red-500" />
              </div>

              <h2
                className={`mt-4 text-lg font-semibold text-center ${titleClass}`}
              >
                Delete Faculty
              </h2>

              <p className={`mt-2 text-sm text-center ${descriptionClass}`}>
                Are you sure you want to delete
                <span className={`font-semibold ${titleClass}`}>
                  {" "}
                  {facultyToDelete?.name}
                </span>
                ?
              </p>

              <p className={`mt-1 text-xs text-center ${descriptionClass}`}>
                This action cannot be undone.
              </p>

              {actionError && (
                <p className="mt-3 text-sm text-red-500 text-center">
                  {actionError}
                </p>
              )}
            </div>

            <div
              className={`flex justify-end gap-3 px-6 py-4 border-t ${borderClass}`}
            >
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setActionError("");
                }}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition ${secondaryButtonClass}`}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={deleteFaculty}
                disabled={deletingFaculty}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deletingFaculty && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                {deletingFaculty ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= PAGE HEADER ================= */}
      <BackButton to="/admin" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${titleClass}`}>Faculty</h1>

          <p className={`text-sm mt-1 ${descriptionClass}`}>
            Manage all registered faculty members in the portal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetAddForm();
            setShowAddModal(true);
          }}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition shadow-sm"
        >
          <Plus size={18} />
          Add Faculty
        </button>
      </div>

      {/* ================= FACULTY CARD ================= */}
      <div
        className={`rounded-2xl border shadow-sm overflow-hidden transition-colors duration-200 ${cardClass}`}
      >
        {/* Card Header */}
        <div
          className={`px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${borderClass}`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDark ? "bg-blue-500/10" : "bg-blue-50"
              }`}
            >
              <Users size={20} className="text-blue-500" />
            </div>

            <div>
              <h2 className={`font-semibold ${titleClass}`}>
                Registered Faculty
              </h2>

              <p className={`text-xs ${descriptionClass}`}>
                {filteredFaculty.length} of {faculty.length} faculty
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className={`absolute left-3 top-1/2 -translate-y-1/2 ${descriptionClass}`}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search faculty..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none text-sm focus:ring-4 transition ${inputClass}`}
            />
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle size={28} className="text-blue-500 animate-spin" />
            <p className={`mt-3 text-sm ${descriptionClass}`}>
              Loading faculty...
            </p>
          </div>
        ) : error ? (
          <div className="text-center py-16 px-6">
            <Users
              size={40}
              className={`mx-auto ${
                isDark ? "text-slate-600" : "text-slate-300"
              }`}
            />

            <p className="mt-3 text-sm font-medium text-red-500">{error}</p>

            <p className={`text-xs mt-1 ${descriptionClass}`}>
              Please check your connection and try again.
            </p>
          </div>
        ) : faculty.length === 0 ? (
          <div className="text-center py-16 px-6">
            <Users
              size={40}
              className={`mx-auto ${
                isDark ? "text-slate-600" : "text-slate-300"
              }`}
            />

            <p className={`mt-3 text-sm font-medium ${mutedTextClass}`}>
              No faculty found
            </p>

            <p className={`text-xs mt-1 ${descriptionClass}`}>
              Add a faculty member to get started.
            </p>
          </div>
        ) : filteredFaculty.length === 0 ? (
          <div className="text-center py-16 px-6">
            <Search
              size={40}
              className={`mx-auto ${
                isDark ? "text-slate-600" : "text-slate-300"
              }`}
            />

            <p className={`mt-3 text-sm font-medium ${mutedTextClass}`}>
              No faculty found
            </p>

            <p className={`text-xs mt-1 ${descriptionClass}`}>
              Try searching with a different name, email, or ID.
            </p>
          </div>
        ) : (
          /* Faculty List */
          <div
            className={`divide-y ${
              isDark ? "divide-slate-700" : "divide-slate-100"
            }`}
          >
            {filteredFaculty.map((member) => (
              <div
                key={member.id}
                className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${rowHoverClass}`}
              >
                {/* Faculty Info */}
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${
                      isDark ? "bg-blue-500/15" : "bg-blue-100"
                    }`}
                  >
                    <span className="text-sm font-semibold text-blue-500">
                      {member.name?.charAt(0)?.toUpperCase() || "F"}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className={`font-medium truncate ${titleClass}`}>
                      {member.name}
                    </p>

                    <div className="flex items-center gap-1.5 mt-1 min-w-0">
                      <Mail
                        size={13}
                        className={`shrink-0 ${descriptionClass}`}
                      />

                      <p className={`text-xs truncate ${descriptionClass}`}>
                        {member.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Side */}
                <div className="flex items-center justify-between sm:justify-end gap-2">
                  <div className="sm:text-right sm:mr-3">
                    <p className={`text-xs ${descriptionClass}`}>Faculty ID</p>

                    <p className={`text-sm font-medium ${mutedTextClass}`}>
                      #{member.id}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openEditModal(member)}
                    className={`p-2 rounded-lg text-blue-500 transition ${
                      isDark ? "hover:bg-blue-500/10" : "hover:bg-blue-50"
                    }`}
                    title="Edit faculty"
                    aria-label={`Edit ${member.name}`}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => openDeleteModal(member)}
                    className={`p-2 rounded-lg text-red-500 transition ${
                      isDark ? "hover:bg-red-500/10" : "hover:bg-red-50"
                    }`}
                    title="Delete faculty"
                    aria-label={`Delete ${member.name}`}
                  >
                    <Trash2 size={17} />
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
