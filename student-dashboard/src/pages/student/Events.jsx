import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Search,
  X,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function Events() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [statusTab, setStatusTab] = useState("all"); // 'all' | 'registered'
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const token = localStorage.getItem("token");

  // --------------------------------
  // Fetch Events
  // --------------------------------
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:5000/api/student/events", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch events");
      }

      setEvents(data.events || []);
    } catch (err) {
      console.error("Events error:", err);
      setError(err.message || "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // --------------------------------
  // Helpers
  // --------------------------------
  const formatDate = (date) => {
    if (!date) return "—";
    const dateOnly = String(date).slice(0, 10);
    const parts = dateOnly.split("-");
    if (parts.length !== 3) return "—";
    const [year, month, day] = parts;
    return `${day}-${month}-${year}`;
  };

  const formatTime = (time) => {
    if (!time) return "";
    const timeOnly = String(time).slice(0, 5);
    const [hours, minutes] = timeOnly.split(":");
    if (hours === undefined || minutes === undefined) return time;
    let hour = Number(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12;
    if (hour === 0) hour = 12;
    return `${hour}:${minutes} ${ampm}`;
  };

  // --------------------------------
  // Filtered Events
  // --------------------------------
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        event.title?.toLowerCase().includes(q) ||
        event.description?.toLowerCase().includes(q) ||
        event.location?.toLowerCase().includes(q) ||
        event.event_type?.toLowerCase().includes(q);

      const matchesType =
        filterType === "all" || event.event_type === filterType;

      const matchesStatus =
        statusTab === "all" ||
        (statusTab === "registered" && Number(event.is_registered) === 1);

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [events, search, filterType, statusTab]);

  // --------------------------------
  // Open Event Modal
  // --------------------------------
  const handleOpenModal = async (event) => {
    setSelectedEvent(event);
    setShowModal(true);
    setError("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/student/events/${event.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = await response.json();
      if (response.ok && data.event) {
        setSelectedEvent(data.event);
      }
    } catch (err) {
      console.error("Fetch event details error:", err);
    }
  };

  // --------------------------------
  // Register / Cancel
  // --------------------------------
  const handleRegistration = async () => {
    if (!selectedEvent) return;

    const isRegistered = Number(selectedEvent.is_registered) === 1;
    const url = `http://localhost:5000/api/student/events/${selectedEvent.id}/${
      isRegistered ? "cancel" : "register"
    }`;

    try {
      setActionLoading(true);
      setError("");
      setSuccessMsg("");

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update registration");
      }

      setSuccessMsg(data.message);
      setShowModal(false);
      setSelectedEvent(null);
      await fetchEvents();
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message || "Failed to update registration");
    } finally {
      setActionLoading(false);
    }
  };

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200 shadow-xs";

  const headingClass = isDark ? "text-slate-100" : "text-slate-800";
  const subtextClass = isDark ? "text-slate-400" : "text-slate-500";
  const dividerClass = isDark ? "border-slate-700" : "border-slate-100";

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        <BackButton to="/student" />
        <div
          className={`flex h-64 items-center justify-center rounded-3xl border shadow-xs ${cardClass}`}
        >
          <div className="flex items-center gap-3 text-slate-400 text-sm font-medium">
            <LoaderCircle size={22} className="animate-spin text-blue-600" />
            Loading events...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <BackButton to="/student" />

      {/* ================= HERO BANNER ================= */}
      <div
        className={`relative overflow-hidden rounded-3xl shadow-lg text-white transition-all duration-300 ${
          isDark
            ? "bg-linear-to-br from-slate-900 via-slate-800 to-blue-950 border border-slate-700/80"
            : "bg-linear-to-br from-blue-600 via-blue-600 to-indigo-700"
        }`}
      >
        {/* Decorative ambient shapes */}
        <div
          className={`absolute -top-20 -right-20 w-72 h-72 rounded-full pointer-events-none transition-colors duration-300 ${
            isDark ? "bg-blue-500/10 blur-2xl" : "bg-white/10"
          }`}
        />
        <div
          className={`absolute -bottom-24 -left-16 w-60 h-60 rounded-full pointer-events-none transition-colors duration-300 ${
            isDark ? "bg-indigo-500/10 blur-2xl" : "bg-white/10"
          }`}
        />

        <div className="relative px-6 py-6 md:px-8 md:py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-md shrink-0 transition-colors duration-300 ${
                  isDark
                    ? "bg-slate-800 text-blue-400 border border-slate-700"
                    : "bg-white text-blue-600"
                }`}
              >
                <CalendarDays size={32} className="sm:w-9 sm:h-9" />
              </div>

              <div>
                <p
                  className={`text-xs sm:text-sm font-medium mb-1 transition-colors duration-300 ${
                    isDark ? "text-blue-300" : "text-blue-100"
                  }`}
                >
                  Campus Opportunities & Workshops
                </p>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Campus Events
                </h1>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-xs transition-colors duration-300 ${
                      isDark
                        ? "bg-slate-800/80 text-slate-300 border border-slate-700"
                        : "bg-white/15 text-white border border-white/20"
                    }`}
                  >
                    Explore workshops, seminars and hackathons
                  </span>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md transition-colors duration-300 ${
                      isDark
                        ? "bg-blue-500/20 text-blue-300 border border-blue-400/30"
                        : "bg-white/20 text-white border border-white/30"
                    }`}
                  >
                    {events.length} Upcoming Events
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= STATUS NOTIFICATIONS ================= */}
      {successMsg && (
        <div
          role="status"
          className={`flex items-center justify-between p-4 rounded-2xl border shadow-xs ${
            isDark
              ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
              : "bg-green-50 border-green-200 text-green-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">{successMsg}</span>
          </div>
          <button
            onClick={() => setSuccessMsg("")}
            className="text-emerald-500 hover:text-emerald-400"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className={`flex items-center justify-between p-4 rounded-2xl border shadow-xs ${
            isDark
              ? "bg-rose-950/40 border-rose-800 text-rose-300"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle size={18} className="text-rose-500 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">{error}</span>
          </div>
          <button
            onClick={() => setError("")}
            className="text-rose-500 hover:text-rose-400"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ================= CONTROLS & SEARCH BAR ================= */}
      <div
        className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 ${cardClass}`}
      >
        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-9.5 pr-3.5 py-2 rounded-xl text-xs outline-none transition ${
              isDark
                ? "bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                : "bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            }`}
          />
        </div>

        {/* Filter Tabs and Category Selector */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setStatusTab("all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap active:scale-95 ${
              statusTab === "all"
                ? "bg-blue-600 text-white shadow-xs"
                : isDark
                  ? "bg-slate-700/60 text-slate-300 hover:bg-slate-700 border border-slate-700"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            All Events ({events.length})
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("registered")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap active:scale-95 ${
              statusTab === "registered"
                ? "bg-blue-600 text-white shadow-xs"
                : isDark
                  ? "bg-slate-700/60 text-slate-300 hover:bg-slate-700 border border-slate-700"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            Registered ({events.filter((e) => Number(e.is_registered) === 1).length})
          </button>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium outline-none transition cursor-pointer border ${
              isDark
                ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800"
                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <option value="all">All Types</option>
            <option value="workshop">Workshop</option>
            <option value="seminar">Seminar</option>
            <option value="webinar">Webinar</option>
            <option value="hackathon">Hackathon</option>
            <option value="placement">Placement</option>
            <option value="competition">Competition</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      {/* ================= SECTION TITLE ================= */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className={`text-base sm:text-lg font-bold ${headingClass}`}>
            Upcoming Events
          </h2>
          <p className={`text-xs mt-0.5 ${subtextClass}`}>
            Find upcoming activities and register to participate.
          </p>
        </div>

        {(filterType !== "all" || statusTab !== "all" || search) && (
          <button
            onClick={() => {
              setFilterType("all");
              setStatusTab("all");
              setSearch("");
            }}
            className="text-xs font-semibold text-blue-500 hover:text-blue-600 transition"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* ================= EVENTS GRID ================= */}
      {filteredEvents.length === 0 ? (
        <div
          className={`rounded-3xl border p-12 text-center flex flex-col items-center justify-center gap-2 ${cardClass}`}
        >
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-1 border ${
              isDark
                ? "bg-slate-700/60 text-slate-400 border-slate-700"
                : "bg-blue-50 text-blue-500 border-blue-100"
            }`}
          >
            <CalendarDays size={28} />
          </div>
          <h3 className={`text-base font-bold ${headingClass}`}>
            No events found
          </h3>
          <p className={`text-xs max-w-sm ${subtextClass}`}>
            {events.length === 0
              ? "There are currently no upcoming events scheduled."
              : "Try adjusting your search query or selected type filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((event) => {
            const isRegistered = Number(event.is_registered) === 1;
            const registeredCount = Number(event.registration_count || 0);
            const capacity = event.capacity ? Number(event.capacity) : null;
            const isFull = capacity !== null && registeredCount >= capacity;

            return (
              <div
                key={event.id}
                className={`rounded-3xl border p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between ${cardClass}`}
              >
                <div>
                  {/* Top Bar: Icon & Category Badges */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                        isDark
                          ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
                          : "bg-blue-50 text-blue-600 border-blue-100"
                      }`}
                    >
                      <CalendarDays size={22} />
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                          isDark
                            ? "bg-blue-500/20 text-blue-300 border-blue-400/30"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                        }`}
                      >
                        {event.event_type || "Event"}
                      </span>

                      {isRegistered && (
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 border ${
                            isDark
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          <CheckCircle2 size={12} /> Registered
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className={`text-base font-bold mb-2 line-clamp-1 ${headingClass}`}>
                    {event.title}
                  </h3>

                  <p className={`text-xs mb-5 line-clamp-2 leading-relaxed ${subtextClass}`}>
                    {event.description || "No description provided."}
                  </p>

                  {/* Meta Information Badges */}
                  <div
                    className={`flex flex-wrap items-center gap-2 text-xs font-medium pt-4 border-t ${dividerClass}`}
                  >
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                        isDark
                          ? "bg-slate-700/50 border-slate-700 text-slate-300"
                          : "bg-slate-50 border-slate-100 text-slate-600"
                      }`}
                    >
                      <CalendarDays size={13} className="text-blue-500" />
                      <span>{formatDate(event.event_date)}</span>
                    </div>

                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                        isDark
                          ? "bg-slate-700/50 border-slate-700 text-slate-300"
                          : "bg-slate-50 border-slate-100 text-slate-600"
                      }`}
                    >
                      <Clock size={13} className="text-indigo-400" />
                      <span>{formatTime(event.start_time)}</span>
                    </div>

                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border max-w-full truncate ${
                        isDark
                          ? "bg-slate-700/50 border-slate-700 text-slate-300"
                          : "bg-slate-50 border-slate-100 text-slate-600"
                      }`}
                    >
                      <MapPin size={13} className="text-rose-500 shrink-0" />
                      <span className="truncate">
                        {event.location || "Online / Campus"}
                      </span>
                    </div>

                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                        isDark
                          ? "bg-slate-700/50 border-slate-700 text-slate-300"
                          : "bg-slate-50 border-slate-100 text-slate-600"
                      }`}
                    >
                      <Users size={13} className="text-emerald-500 shrink-0" />
                      <span>
                        {registeredCount}
                        {capacity ? ` / ${capacity}` : ""} seats
                        {isFull && !isRegistered && " (Full)"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Button */}
                <button
                  type="button"
                  onClick={() => handleOpenModal(event)}
                  className={`w-full mt-5 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-xs cursor-pointer ${
                    isRegistered
                      ? isDark
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20"
                  }`}
                >
                  {isRegistered ? "View Details / Cancel" : "View Details & Register"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= EVENT DETAILS MODAL ================= */}
      {showModal && selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => {
            setShowModal(false);
            setSelectedEvent(null);
          }}
        >
          <div
            className={`w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border ${
              isDark
                ? "bg-slate-800 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-800"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Banner */}
            <div className="bg-linear-to-br from-blue-600 to-indigo-700 p-6 text-white flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
                  {selectedEvent.event_type || "Event"}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold mt-2 tracking-tight">
                  {selectedEvent.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setSelectedEvent(null);
                }}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Description
                </h3>
                <p className={`text-xs sm:text-sm mt-1 leading-relaxed whitespace-pre-line ${subtextClass}`}>
                  {selectedEvent.description || "No description available."}
                </p>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
                <div
                  className={`p-3.5 rounded-2xl border ${
                    isDark
                      ? "bg-slate-700/40 border-slate-700 text-slate-200"
                      : "bg-slate-50 border-slate-100 text-slate-700"
                  }`}
                >
                  <p className="text-[11px] text-slate-400 font-medium">Date</p>
                  <p className="font-semibold mt-0.5">
                    {formatDate(selectedEvent.event_date)}
                  </p>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border ${
                    isDark
                      ? "bg-slate-700/40 border-slate-700 text-slate-200"
                      : "bg-slate-50 border-slate-100 text-slate-700"
                  }`}
                >
                  <p className="text-[11px] text-slate-400 font-medium">Time</p>
                  <p className="font-semibold mt-0.5">
                    {formatTime(selectedEvent.start_time)}
                    {selectedEvent.end_time && ` - ${formatTime(selectedEvent.end_time)}`}
                  </p>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border ${
                    isDark
                      ? "bg-slate-700/40 border-slate-700 text-slate-200"
                      : "bg-slate-50 border-slate-100 text-slate-700"
                  }`}
                >
                  <p className="text-[11px] text-slate-400 font-medium">Location</p>
                  <p className="font-semibold mt-0.5 truncate">
                    {selectedEvent.location || "Campus / Online"}
                  </p>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border ${
                    isDark
                      ? "bg-slate-700/40 border-slate-700 text-slate-200"
                      : "bg-slate-50 border-slate-100 text-slate-700"
                  }`}
                >
                  <p className="text-[11px] text-slate-400 font-medium">Seats</p>
                  <p className="font-semibold mt-0.5">
                    {selectedEvent.registration_count || 0}
                    {selectedEvent.capacity ? ` / ${selectedEvent.capacity}` : ""}{" "}
                    registered
                  </p>
                </div>
              </div>

              {selectedEvent.registration_deadline && (
                <div
                  className={`p-3.5 rounded-2xl text-xs border ${
                    isDark
                      ? "bg-amber-950/40 border-amber-900/60 text-amber-300"
                      : "bg-amber-50 border-amber-200 text-amber-800"
                  }`}
                >
                  <span className="font-semibold">Registration Deadline: </span>
                  <span>{formatDate(selectedEvent.registration_deadline)}</span>
                </div>
              )}

              {Number(selectedEvent.is_registered) === 1 && (
                <div
                  className={`p-3.5 rounded-2xl text-xs border flex items-center gap-2 ${
                    isDark
                      ? "bg-emerald-950/40 border-emerald-900/60 text-emerald-300"
                      : "bg-emerald-50 border-emerald-200 text-emerald-800"
                  }`}
                >
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  <span>You are currently registered for this event.</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className={`pt-3 border-t flex gap-3 justify-end ${dividerClass}`}>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setSelectedEvent(null);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    isDark
                      ? "bg-slate-700 hover:bg-slate-600 text-slate-200"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  Close
                </button>

                {Number(selectedEvent.is_registered) === 1 ? (
                  <button
                    type="button"
                    onClick={handleRegistration}
                    disabled={actionLoading}
                    className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-xs"
                  >
                    {actionLoading && (
                      <LoaderCircle size={15} className="animate-spin" />
                    )}
                    Cancel Registration
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRegistration}
                    disabled={
                      actionLoading ||
                      (selectedEvent.capacity !== null &&
                        selectedEvent.capacity !== undefined &&
                        Number(selectedEvent.registration_count || 0) >=
                          Number(selectedEvent.capacity))
                    }
                    className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition flex items-center gap-1.5 shadow-md shadow-blue-600/20 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {actionLoading && (
                      <LoaderCircle size={15} className="animate-spin" />
                    )}
                    {selectedEvent.capacity !== null &&
                    selectedEvent.capacity !== undefined &&
                    Number(selectedEvent.registration_count || 0) >=
                      Number(selectedEvent.capacity)
                      ? "Event Full"
                      : "Register Now"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
