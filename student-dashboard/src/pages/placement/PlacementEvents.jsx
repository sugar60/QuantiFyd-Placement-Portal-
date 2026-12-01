import { useEffect, useState } from "react";
import {
  CalendarDays,
  MapPin,
  Users,
  Calendar,
  Search,
  Eye,
  X,
  LoaderCircle,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const API_BASE = "http://localhost:5000";

export default function PlacementEvents() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Registered students modal
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/api/placement/drives`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.drives) {
          setEvents(data.drives);
        }
      } catch (err) {
        console.error("Fetch placement events error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const openApplicantsModal = async (ev) => {
    setSelectedEvent(ev);
    setApplicants([]);
    try {
      setLoadingApplicants(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/placement/drives/${ev.id}/applicants`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.applicants) {
        setApplicants(data.applicants);
      }
    } catch (err) {
      console.error("Fetch event applicants error:", err);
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

  const filtered = events.filter(
    (ev) =>
      ev.title?.toLowerCase().includes(search.toLowerCase()) ||
      ev.location?.toLowerCase().includes(search.toLowerCase()) ||
      ev.description?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${textHead}`}>
            Pre-Placement Talks & Sessions
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Corporate webinars, GD/PI workshops, and industry interaction sessions.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={18}
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
          />
          <input
            type="text"
            placeholder="Search event or topic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 text-sm rounded-xl border outline-none transition ${inputCls}`}
          />
        </div>
      </div>

      {loading ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <LoaderCircle
            size={28}
            className="mx-auto mb-2 animate-spin text-indigo-500"
          />
          <p className={`text-sm ${textSub}`}>Loading placement sessions...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <CalendarDays size={36} className="mx-auto mb-2 text-slate-400" />
          <p className={`text-sm font-medium ${textHead}`}>No events scheduled</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((ev) => (
            <div
              key={ev.id}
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
                    {ev.category || "PlaceCOM Event"}
                  </span>

                  <span className={`flex items-center gap-1 text-xs ${textSub}`}>
                    <Calendar size={13} />
                    {ev.event_date
                      ? new Date(ev.event_date).toLocaleDateString()
                      : "TBA"}
                  </span>
                </div>

                <h3 className={`text-base font-bold line-clamp-1 ${textHead}`}>
                  {ev.title}
                </h3>

                <p
                  className={`text-xs mt-2 line-clamp-2 leading-relaxed ${textSub}`}
                >
                  {ev.description ||
                    "Corporate engagement & recruitment readiness session."}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700/80 space-y-3 text-xs font-medium">
                <div className="flex items-center justify-between">
                  <span className={`flex items-center gap-1.5 ${textSub}`}>
                    <MapPin size={14} className="text-rose-500 shrink-0" />
                    <span className="truncate">{ev.location || "Auditorium"}</span>
                  </span>

                  <span className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-semibold shrink-0">
                    <Users size={14} />
                    {ev.appliedCount || 0} Registered
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openApplicantsModal(ev)}
                  className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isDark
                      ? "bg-slate-700 text-slate-200 hover:bg-slate-650"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Eye size={14} />
                  <span>View Registered Students</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Registered Students Modal */}
      {selectedEvent && (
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
                <h2 className="text-base font-bold">{selectedEvent.title}</h2>
                <p className={`text-xs ${textSub}`}>
                  Registered Attendees ({applicants.length})
                </p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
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
                    No attendees registered for this session yet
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
                        <th className="py-2.5 px-3">Student</th>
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
