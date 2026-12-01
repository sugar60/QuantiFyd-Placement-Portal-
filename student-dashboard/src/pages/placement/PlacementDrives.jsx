import { useEffect, useState } from "react";
import {
  Briefcase,
  Calendar,
  MapPin,
  Users,
  Search,
  Plus,
  Trash2,
  Eye,
  X,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const API_BASE = "http://localhost:5000";

export default function PlacementDrives() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Create Drive Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("Placement Cell Auditorium");
  const [eventDate, setEventDate] = useState("");
  const [startTime, setStartTime] = useState("10:00:00");
  const [endTime, setEndTime] = useState("17:00:00");
  const [capacity, setCapacity] = useState("100");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState("");

  // Applicants Modal
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchDrives = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/placement/drives`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.drives) {
        setDrives(data.drives);
      }
    } catch (err) {
      console.error("Fetch drives error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrives();
  }, []);

  const handleCreateDrive = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!title.trim() || !eventDate || !startTime) {
      setFormError("Title, date, and start time are required.");
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/placement/drives`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          location: location.trim(),
          event_date: eventDate,
          start_time: startTime,
          end_time: endTime,
          capacity: Number(capacity) || 100,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.message || "Failed to schedule drive.");
        return;
      }

      setShowCreateModal(false);
      setTitle("");
      setDescription("");
      setEventDate("");
      showToast("Recruitment drive scheduled successfully.");
      await fetchDrives();
    } catch (err) {
      console.error("Create drive error:", err);
      setFormError("Network error while creating drive.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDrive = async (driveId, driveTitle) => {
    if (!window.confirm(`Are you sure you want to remove "${driveTitle}"?`)) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/placement/drives/${driveId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("Drive deleted successfully.");
        await fetchDrives();
      }
    } catch (err) {
      console.error("Delete drive error:", err);
    }
  };

  const openApplicantsModal = async (drive) => {
    setSelectedDrive(drive);
    setApplicants([]);
    try {
      setLoadingApplicants(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/placement/drives/${drive.id}/applicants`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.applicants) {
        setApplicants(data.applicants);
      }
    } catch (err) {
      console.error("Fetch applicants error:", err);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";
  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";
  const modalBg = isDark
    ? "bg-slate-900 border border-slate-700 text-slate-100"
    : "bg-white border border-slate-200 text-slate-800";
  const inputCls = isDark
    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500"
    : "bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-600";
  const labelCls = isDark ? "text-slate-300" : "text-slate-600";

  const filtered = drives.filter(
    (d) =>
      d.title?.toLowerCase().includes(search.toLowerCase()) ||
      d.category?.toLowerCase().includes(search.toLowerCase()) ||
      d.location?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold bg-slate-900 text-white border border-slate-700">
          <CheckCircle size={17} className="text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${textHead}`}>
            Campus Placement Drives
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Oversee on-campus recruitment, interview sessions, and registered
            applicants.
          </p>
        </div>

        <button
          onClick={() => {
            setFormError("");
            setShowCreateModal(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus size={18} />
          <span>Schedule Placement Drive</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative w-full sm:w-80">
        <Search
          size={18}
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
        />
        <input
          type="text"
          placeholder="Search drive or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`w-full pl-10 pr-4 py-2 text-sm rounded-xl border outline-none transition ${inputCls}`}
        />
      </div>

      {loading ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <LoaderCircle
            size={28}
            className="mx-auto mb-2 animate-spin text-indigo-500"
          />
          <p className={`text-sm ${textSub}`}>Loading placement drives...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <Briefcase size={36} className="mx-auto mb-2 text-slate-400" />
          <p className={`text-sm font-medium ${textHead}`}>
            No placement drives found
          </p>
          <p className={`text-xs mt-1 ${textSub}`}>
            Click "Schedule Placement Drive" to create an upcoming recruitment
            event.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((d) => (
            <div
              key={d.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all hover:shadow-md ${cardBg}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      isDark
                        ? "bg-indigo-950/70 text-indigo-400 border border-indigo-800/50"
                        : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                    }`}
                  >
                    {d.category || "Placement Drive"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className={`flex items-center gap-1 text-xs ${textSub}`}>
                      <Calendar size={13} />
                      {d.event_date
                        ? new Date(d.event_date).toLocaleDateString()
                        : "Upcoming"}
                    </span>
                    <button
                      onClick={() => handleDeleteDrive(d.id, d.title)}
                      className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                      title="Remove drive"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <h3 className={`text-base font-bold line-clamp-1 ${textHead}`}>
                  {d.title}
                </h3>

                <p
                  className={`text-xs mt-2 line-clamp-2 leading-relaxed ${textSub}`}
                >
                  {d.description ||
                    "Campus recruitment and placement assessment drive."}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700/80 space-y-3">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className={`flex items-center gap-1.5 ${textSub}`}>
                    <MapPin size={14} className="text-rose-500 shrink-0" />
                    <span className="truncate">
                      {d.location || "Placement Cell"}
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-semibold shrink-0">
                    <Users size={14} />
                    {d.appliedCount || 0} Registered
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openApplicantsModal(d)}
                  className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isDark
                      ? "bg-slate-700 text-slate-200 hover:bg-slate-650"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Eye size={14} />
                  <span>View Registered Candidates</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Drive Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div
            className={`w-full max-w-lg rounded-2xl shadow-xl p-6 space-y-4 ${modalBg}`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Schedule Placement Drive</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="flex items-center gap-2 p-3 rounded-xl text-xs font-medium bg-rose-500/15 text-rose-500 border border-rose-500/30">
                <AlertCircle size={15} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateDrive} className="space-y-3.5">
              <div>
                <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                  Drive Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Microsoft India Campus Recruitment 2026"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                  Venue / Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Main Auditorium / Lab 4"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                    Drive Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className={`w-full px-2.5 py-2 text-xs rounded-xl border outline-none ${inputCls}`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                    Start Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className={`w-full px-2.5 py-2 text-xs rounded-xl border outline-none ${inputCls}`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                    Max Capacity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className={`w-full px-2.5 py-2 text-xs rounded-xl border outline-none ${inputCls}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                  Description & Rounds
                </label>
                <textarea
                  rows={3}
                  placeholder="Online assessment, technical interview rounds, eligibility guidelines..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none resize-none ${inputCls}`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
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
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Scheduling..." : "Schedule Drive"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Registered Candidates Modal */}
      {selectedDrive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div
            className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl shadow-xl overflow-hidden ${modalBg}`}
          >
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${
                isDark ? "border-slate-700" : "border-slate-200"
              }`}
            >
              <div>
                <h2 className="text-base font-bold">{selectedDrive.title}</h2>
                <p className={`text-xs ${textSub}`}>
                  Registered Applicants ({applicants.length})
                </p>
              </div>
              <button
                onClick={() => setSelectedDrive(null)}
                className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {loadingApplicants ? (
                <div className="py-10 text-center">
                  <LoaderCircle className="mx-auto animate-spin text-indigo-500" />
                </div>
              ) : applicants.length === 0 ? (
                <div className="py-10 text-center">
                  <Users size={32} className="mx-auto mb-2 text-slate-400" />
                  <p className={`text-sm font-medium ${textHead}`}>
                    No students have registered for this drive yet
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead
                      className={`text-xs uppercase font-semibold border-b ${
                        isDark ? "border-slate-700" : "border-slate-200"
                      } ${textSub}`}
                    >
                      <tr>
                        <th className="py-2.5 px-3">Candidate</th>
                        <th className="py-2.5 px-3">Email</th>
                        <th className="py-2.5 px-3">Registered At</th>
                      </tr>
                    </thead>
                    <tbody
                      className={`divide-y ${
                        isDark ? "divide-slate-700" : "divide-slate-200"
                      }`}
                    >
                      {applicants.map((app) => (
                        <tr key={app.id}>
                          <td className={`py-3 px-3 font-semibold ${textHead}`}>
                            {app.name}
                          </td>
                          <td className={`py-3 px-3 text-xs ${textSub}`}>
                            {app.email}
                          </td>
                          <td className={`py-3 px-3 text-xs ${textSub}`}>
                            {app.registered_at
                              ? new Date(app.registered_at).toLocaleString()
                              : "—"}
                          </td>
                        </tr>
                      ))}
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
