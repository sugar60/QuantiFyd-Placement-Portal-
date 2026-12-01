import { useEffect, useState } from "react";
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  Search,
  X,
  LoaderCircle,
  Eye,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const API_BASE = "http://localhost:5000";

export default function FacultyEvents() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  // View-only Attendees Modal
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/api/faculty/events`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.events) {
          setEvents(data.events);
        }
      } catch (err) {
        console.error("Fetch events error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const openAttendeesModal = async (ev) => {
    setSelectedEvent(ev);
    setRegistrations([]);
    try {
      setLoadingRegistrations(true);
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${API_BASE}/api/faculty/events/${ev.id}/registrations`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await res.json();
      if (res.ok && data.registrations) {
        setRegistrations(data.registrations);
      }
    } catch (err) {
      console.error("Fetch event registrations error:", err);
    } finally {
      setLoadingRegistrations(false);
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
    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-sky-500"
    : "bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-slate-600";
  const dividerCls = isDark ? "border-slate-700" : "border-slate-200";

  const eventTypes = [
    "all",
    ...Array.from(
      new Set(
        events
          .map((e) => e.event_type)
          .filter(Boolean)
          .map((t) => t.toLowerCase()),
      ),
    ),
  ];

  const filteredEvents = events.filter((ev) => {
    const matchesType =
      typeFilter === "all" ||
      (ev.event_type || "").toLowerCase() === typeFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ev.title?.toLowerCase().includes(q) ||
      ev.location?.toLowerCase().includes(q) ||
      ev.description?.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-bold ${textHead}`}>
          Campus & Department Events
        </h1>
        <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
          View academic seminars, hackathons, guest lectures, and student
          registrations.
        </p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search
            size={17}
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
          />
          <input
            type="text"
            placeholder="Search events or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 text-sm rounded-xl border outline-none transition ${inputCls}`}
          />
        </div>

        {eventTypes.length > 1 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {eventTypes.map((t) => (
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
        )}
      </div>

      {loading ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <LoaderCircle
            size={28}
            className="mx-auto mb-2 animate-spin text-sky-500"
          />
          <p className={`text-sm ${textSub}`}>Loading events schedule...</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <Calendar size={36} className="mx-auto mb-2 text-slate-400" />
          <p className={`text-sm font-medium ${textHead}`}>
            No events scheduled
          </p>
          <p className={`text-xs mt-1 ${textSub}`}>
            {events.length === 0
              ? "There are currently no upcoming or past events."
              : "Try adjusting your search or filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all hover:shadow-md ${cardBg}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                      isDark
                        ? "bg-sky-950/70 text-sky-400 border border-sky-800/50"
                        : "bg-sky-50 text-sky-700 border border-sky-200"
                    }`}
                  >
                    {ev.event_type || "Workshop"}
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
                    "Departmental event for student skill development."}
                </p>

                {(ev.start_time || ev.end_time) && (
                  <div
                    className={`flex items-center gap-1.5 text-xs mt-3 ${textSub}`}
                  >
                    <Clock size={13} />
                    <span>
                      {ev.start_time ? ev.start_time.slice(0, 5) : ""}
                      {ev.end_time ? ` - ${ev.end_time.slice(0, 5)}` : ""}
                    </span>
                  </div>
                )}
              </div>

              <div
                className={`mt-5 pt-4 border-t ${dividerCls} space-y-3 text-xs font-medium`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`flex items-center gap-1.5 truncate ${textSub}`}>
                    <MapPin size={14} className="text-rose-500 shrink-0" />
                    <span className="truncate">
                      {ev.location || "Campus Hall"}
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400 shrink-0">
                    <Users size={14} />
                    {ev.attendeesCount || 0}
                    {ev.capacity ? ` / ${ev.capacity}` : ""} Registered
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openAttendeesModal(ev)}
                  className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isDark
                      ? "bg-slate-700/80 text-slate-200 hover:bg-slate-700"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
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

      {/* View-only Registered Students Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div
            className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl shadow-xl overflow-hidden ${modalBg}`}
          >
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${dividerCls}`}
            >
              <div>
                <h2 className="text-lg font-bold">{selectedEvent.title}</h2>
                <p className={`text-xs ${textSub}`}>
                  Registered Students ({registrations.length})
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
              {loadingRegistrations ? (
                <div className="py-10 text-center">
                  <LoaderCircle className="mx-auto animate-spin text-sky-500" />
                </div>
              ) : registrations.length === 0 ? (
                <div className="py-10 text-center">
                  <Users size={32} className="mx-auto mb-2 text-slate-400" />
                  <p className={`text-sm font-medium ${textHead}`}>
                    No students registered yet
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
                        <th className="py-2.5 px-3">Email</th>
                        <th className="py-2.5 px-3">Registered At</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${dividerCls}`}>
                      {registrations.map((reg) => (
                        <tr key={reg.id}>
                          <td className={`py-3 px-3 font-semibold ${textHead}`}>
                            {reg.name}
                          </td>
                          <td className={`py-3 px-3 text-xs ${textSub}`}>
                            {reg.email}
                          </td>
                          <td className={`py-3 px-3 text-xs ${textSub}`}>
                            {reg.registered_at
                              ? new Date(reg.registered_at).toLocaleString()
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
