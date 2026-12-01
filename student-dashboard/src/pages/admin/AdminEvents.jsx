import { useEffect, useMemo, useState } from "react";

import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Eye,
  LoaderCircle,
  UserRound,
} from "lucide-react";

import BackButton from "../../components/dashboard/BackButton";
import { useTheme } from "../../context/ThemeContext";

export default function AdminEvents() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [eventType, setEventType] = useState("all");

  const [showEventModal, setShowEventModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRegistrationsModal, setShowRegistrationsModal] = useState(false);

  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [registrations, setRegistrations] = useState([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    event_type: "workshop",
    location: "",
    event_date: "",
    start_time: "",
    end_time: "",
    registration_deadline: "",
    capacity: "",
  });

  const token = localStorage.getItem("token");

  // --------------------------------
  // Theme styles
  // Same pattern as AdminCourseCreate
  // --------------------------------

  const titleClass = isDark ? "text-white" : "text-slate-800";

  const descriptionClass = isDark ? "text-slate-400" : "text-slate-500";

  const cardClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200/80";

  const labelClass = isDark ? "text-slate-200" : "text-slate-700";

  const inputClass = isDark
    ? "bg-slate-900 border-slate-600 text-slate-100 placeholder:text-slate-500 focus:ring-blue-500/20 focus:border-blue-500"
    : "bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:ring-blue-50";

  const footerClass = isDark ? "border-slate-700" : "border-slate-100";

  const cancelButtonClass = isDark
    ? "text-slate-300 border-slate-600 hover:bg-slate-700 hover:text-white"
    : "text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-800";

  const subtleClass = isDark ? "bg-slate-900" : "bg-slate-50";

  const modalClass = isDark
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200/80";

  const secondaryTextClass = isDark ? "text-slate-300" : "text-slate-600";

  const mutedIconClass = isDark ? "text-slate-600" : "text-slate-300";

  const closeButtonClass = isDark
    ? "text-slate-400 hover:bg-slate-700 hover:text-white"
    : "text-slate-400 hover:bg-slate-100 hover:text-slate-600";

  // --------------------------------
  // Fetch Events
  // --------------------------------

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/admin/events", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch events");
      }

      setEvents(data.events || []);
    } catch (error) {
      console.error("Fetch events error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // --------------------------------
  // Form Change
  // --------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // --------------------------------
  // Open Create Modal
  // --------------------------------

  const openCreateModal = () => {
    setEditingEvent(null);

    setForm({
      title: "",
      description: "",
      event_type: "workshop",
      location: "",
      event_date: "",
      start_time: "",
      end_time: "",
      registration_deadline: "",
      capacity: "",
    });

    setShowEventModal(true);
  };

  // --------------------------------
  // Open Edit Modal
  // --------------------------------

  const openEditModal = (event) => {
    setEditingEvent(event);

    setForm({
      title: event.title || "",
      description: event.description || "",
      event_type: event.event_type || "other",
      location: event.location || "",
      event_date: event.event_date ? String(event.event_date).slice(0, 10) : "",
      start_time: event.start_time ? String(event.start_time).slice(0, 5) : "",
      end_time: event.end_time ? String(event.end_time).slice(0, 5) : "",
      registration_deadline: event.registration_deadline
        ? String(event.registration_deadline).slice(0, 10)
        : "",
      capacity:
        event.capacity !== null && event.capacity !== undefined
          ? event.capacity
          : "",
    });

    setShowEventModal(true);
  };

  // --------------------------------
  // Create / Update Event
  // --------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const url = editingEvent
        ? `http://localhost:5000/api/admin/events/${editingEvent.id}`
        : "http://localhost:5000/api/admin/events";

      const method = editingEvent ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          capacity: form.capacity === "" ? null : Number(form.capacity),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save event");
      }

      setShowEventModal(false);
      setEditingEvent(null);

      await fetchEvents();
    } catch (error) {
      console.error("Save event error:", error);
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // Delete Event
  // --------------------------------

  const openDeleteModal = (event) => {
    setSelectedEvent(event);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!selectedEvent) return;

    try {
      setDeleting(true);

      const response = await fetch(
        `http://localhost:5000/api/admin/events/${selectedEvent.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete event");
      }

      setShowDeleteModal(false);
      setSelectedEvent(null);

      await fetchEvents();
    } catch (error) {
      console.error("Delete event error:", error);
      alert(error.message);
    } finally {
      setDeleting(false);
    }
  };

  // --------------------------------
  // View Registrations
  // --------------------------------

  const openRegistrations = async (event) => {
    setSelectedEvent(event);
    setRegistrations([]);
    setShowRegistrationsModal(true);
    setLoadingRegistrations(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/events/${event.id}/registrations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch registrations");
      }

      setRegistrations(data.registrations || []);
    } catch (error) {
      console.error("Registrations error:", error);
      setRegistrations([]);
    } finally {
      setLoadingRegistrations(false);
    }
  };

  // --------------------------------
  // Search + Filter
  // --------------------------------

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        event.title?.toLowerCase().includes(searchText) ||
        event.description?.toLowerCase().includes(searchText) ||
        event.location?.toLowerCase().includes(searchText);

      const matchesType = eventType === "all" || event.event_type === eventType;

      return matchesSearch && matchesType;
    });
  }, [events, search, eventType]);

  // --------------------------------
  // Helpers
  // --------------------------------

  const formatDate = (date) => {
    if (!date) return "—";

    const dateOnly = String(date).slice(0, 10);
    const [year, month, day] = dateOnly.split("-");

    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
    ).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = String(time).slice(0, 5).split(":");

    const date = new Date();
    date.setHours(Number(hours));
    date.setMinutes(Number(minutes));

    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const eventTypeLabel = (type) => {
    const labels = {
      workshop: "Workshop",
      seminar: "Seminar",
      webinar: "Webinar",
      hackathon: "Hackathon",
      placement: "Placement",
      competition: "Competition",
      other: "Other",
    };

    return labels[type] || type;
  };

  // --------------------------------
  // UI
  // --------------------------------

  return (
    <div className="space-y-6">
      <BackButton to="/admin" />

      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${titleClass}`}>Events</h1>

          <p className={`mt-1 text-sm ${descriptionClass}`}>
            Create and manage university events for students.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Event
        </button>
      </div>

      {/* Search + Filter */}
      <div className={`rounded-2xl border p-5 shadow-sm ${cardClass}`}>
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search events..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none transition focus:ring-4 ${inputClass}`}
            />
          </div>

          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className={`rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
          >
            <option value="all">All Event Types</option>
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

      {/* Event Count */}
      {!loading && (
        <p className={`text-sm font-medium ${descriptionClass}`}>
          Showing {filteredEvents.length} event
          {filteredEvents.length !== 1 ? "s" : ""}
        </p>
      )}

      {/* Events */}
      {loading ? (
        <div
          className={`flex min-h-60 items-center justify-center rounded-2xl border shadow-sm ${cardClass}`}
        >
          <LoaderCircle size={32} className="animate-spin text-blue-600" />
        </div>
      ) : filteredEvents.length === 0 ? (
        <div
          className={`rounded-2xl border px-6 py-16 text-center shadow-sm ${cardClass}`}
        >
          <CalendarDays size={42} className={`mx-auto ${mutedIconClass}`} />

          <h3 className={`mt-4 text-lg font-semibold ${titleClass}`}>
            {events.length === 0 ? "No events yet" : "No events found"}
          </h3>

          <p className={`mt-1 text-sm ${descriptionClass}`}>
            {events.length === 0
              ? "Create your first event to get started."
              : "Try changing your search or filter."}
          </p>

          {events.length === 0 && (
            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={17} />
              Create Event
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredEvents.map((event) => {
            const registered = Number(event.registration_count || 0);

            const capacity =
              event.capacity !== null && event.capacity !== undefined
                ? Number(event.capacity)
                : null;

            const isFull = capacity !== null && registered >= capacity;

            const registrationPercentage =
              capacity !== null && capacity > 0
                ? Math.min((registered / capacity) * 100, 100)
                : 0;

            return (
              <div
                key={event.id}
                className={`rounded-2xl border p-6 shadow-sm transition hover:shadow-md ${cardClass}`}
              >
                {/* Event Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                      <CalendarDays size={23} />
                    </div>

                    <div className="min-w-0">
                      <h2
                        className={`truncate text-lg font-bold ${titleClass}`}
                      >
                        {event.title}
                      </h2>

                      <span className="mt-1 inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold capitalize text-blue-500">
                        {eventTypeLabel(event.event_type)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {event.description && (
                  <p
                    className={`mt-5 line-clamp-2 text-sm leading-6 ${descriptionClass}`}
                  >
                    {event.description}
                  </p>
                )}

                {/* Event Details */}
                <div className={`mt-5 space-y-3 text-sm ${secondaryTextClass}`}>
                  <div className="flex items-center gap-3">
                    <CalendarDays
                      size={17}
                      className="shrink-0 text-blue-500"
                    />
                    <span>{formatDate(event.event_date)}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock size={17} className="shrink-0 text-blue-500" />
                    <span>
                      {formatTime(event.start_time)}
                      {event.end_time && ` - ${formatTime(event.end_time)}`}
                    </span>
                  </div>

                  {event.location && (
                    <div className="flex items-center gap-3">
                      <MapPin size={17} className="shrink-0 text-blue-500" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  )}
                </div>

                {/* Registrations */}
                <div className={`mt-5 rounded-xl p-4 ${subtleClass}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Users size={17} className="text-blue-600" />

                      <span className={`text-sm font-semibold ${titleClass}`}>
                        Registrations
                      </span>
                    </div>

                    <span
                      className={`text-sm font-bold ${
                        isFull ? "text-red-500" : "text-blue-500"
                      }`}
                    >
                      {registered}
                      {capacity !== null && ` / ${capacity}`}
                    </span>
                  </div>

                  {capacity !== null && capacity > 0 && (
                    <div
                      className={`mt-3 h-2 overflow-hidden rounded-full ${
                        isDark ? "bg-slate-700" : "bg-slate-200"
                      }`}
                    >
                      <div
                        className={`h-full rounded-full transition-all ${
                          isFull ? "bg-red-500" : "bg-blue-600"
                        }`}
                        style={{
                          width: `${registrationPercentage}%`,
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    onClick={() => openRegistrations(event)}
                    className="flex items-center gap-2 rounded-lg border border-blue-500/30 px-3 py-2 text-xs font-semibold text-blue-500 transition hover:bg-blue-500/10"
                  >
                    <Eye size={15} />
                    Registrations
                  </button>

                  <button
                    onClick={() => openEditModal(event)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${cancelButtonClass}`}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    onClick={() => openDeleteModal(event)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      isDark
                        ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                        : "border-red-200 text-red-500 hover:bg-red-50"
                    }`}
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==========================================
          CREATE / EDIT EVENT MODAL
      ========================================== */}

      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            className={`max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border shadow-2xl ${modalClass}`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between border-b px-6 py-5 ${footerClass}`}
            >
              <div>
                <h2 className={`text-xl font-bold ${titleClass}`}>
                  {editingEvent ? "Edit Event" : "Create Event"}
                </h2>

                <p className={`mt-1 text-sm ${descriptionClass}`}>
                  {editingEvent
                    ? "Update the event details."
                    : "Add a new event for students."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEventModal(false)}
                className={`rounded-lg p-2 transition ${closeButtonClass}`}
                aria-label="Close event form"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className={`mb-2 block ${labelClass}`}>
                  Event Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter event title"
                  required
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                />
              </div>

              <div>
                <label className={`mb-2 block ${labelClass}`}>
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the event..."
                  rows={4}
                  className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={`mb-2 block ${labelClass}`}>
                    Event Type
                  </label>

                  <select
                    name="event_type"
                    value={form.event_type}
                    onChange={handleChange}
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                  >
                    <option value="workshop">Workshop</option>
                    <option value="seminar">Seminar</option>
                    <option value="webinar">Webinar</option>
                    <option value="hackathon">Hackathon</option>
                    <option value="placement">Placement</option>
                    <option value="competition">Competition</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className={`mb-2 block ${labelClass}`}>Capacity</label>

                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    min="1"
                    placeholder="Optional"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                  />
                </div>
              </div>

              <div>
                <label className={`mb-2 block ${labelClass}`}>Location</label>

                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. UPES Seminar Hall"
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={`mb-2 block ${labelClass}`}>
                    Event Date
                  </label>

                  <input
                    type="date"
                    name="event_date"
                    value={form.event_date}
                    onChange={handleChange}
                    required
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                  />
                </div>

                <div>
                  <label className={`mb-2 block ${labelClass}`}>
                    Registration Deadline
                  </label>

                  <input
                    type="date"
                    name="registration_deadline"
                    value={form.registration_deadline}
                    onChange={handleChange}
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={`mb-2 block ${labelClass}`}>
                    Start Time
                  </label>

                  <input
                    type="time"
                    name="start_time"
                    value={form.start_time}
                    onChange={handleChange}
                    required
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                  />
                </div>

                <div>
                  <label className={`mb-2 block ${labelClass}`}>End Time</label>

                  <input
                    type="time"
                    name="end_time"
                    value={form.end_time}
                    onChange={handleChange}
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${inputClass}`}
                  />
                </div>
              </div>

              {/* Footer */}
              <div
                className={`flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end ${footerClass}`}
              >
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className={`rounded-xl border px-5 py-2.5 text-sm font-semibold transition active:scale-95 ${cancelButtonClass}`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}

                  {editingEvent ? "Update Event" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          DELETE EVENT MODAL
      ========================================== */}

      {showDeleteModal && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${modalClass}`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
              <Trash2 size={22} />
            </div>

            <h2 className={`mt-4 text-xl font-bold ${titleClass}`}>
              Delete Event?
            </h2>

            <p className={`mt-2 text-sm leading-6 ${descriptionClass}`}>
              Are you sure you want to delete{" "}
              <span className={`font-semibold ${titleClass}`}>
                {selectedEvent.title}
              </span>
              ? All student registrations for this event will also be removed.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setShowDeleteModal(false)}
                className={`rounded-xl border px-5 py-2.5 text-sm font-semibold transition active:scale-95 ${cancelButtonClass}`}
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting && (
                  <LoaderCircle size={17} className="animate-spin" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          REGISTRATIONS MODAL
      ========================================== */}

      {showRegistrationsModal && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            className={`max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl ${modalClass}`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between border-b px-6 py-5 ${footerClass}`}
            >
              <div className="min-w-0">
                <h2 className={`text-xl font-bold ${titleClass}`}>
                  Registered Students
                </h2>

                <p className={`mt-1 truncate text-sm ${descriptionClass}`}>
                  {selectedEvent.title}
                </p>
              </div>

              <button
                onClick={() => setShowRegistrationsModal(false)}
                className={`rounded-lg p-2 transition ${closeButtonClass}`}
                aria-label="Close registrations"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="max-h-[65vh] overflow-y-auto p-6">
              {loadingRegistrations ? (
                <div className="flex justify-center py-12">
                  <LoaderCircle
                    size={30}
                    className="animate-spin text-blue-600"
                  />
                </div>
              ) : registrations.length === 0 ? (
                <div className="py-12 text-center">
                  <Users size={40} className={`mx-auto ${mutedIconClass}`} />

                  <p className={`mt-3 font-semibold ${titleClass}`}>
                    No students registered yet
                  </p>

                  <p className={`mt-1 text-sm ${descriptionClass}`}>
                    Students will appear here once they register.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {registrations.map((student) => (
                    <div
                      key={student.id}
                      className={`flex items-center gap-4 rounded-xl border p-4 ${footerClass}`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                        <UserRound size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className={`font-semibold ${titleClass}`}>
                          {student.name}
                        </p>

                        <p className={`truncate text-sm ${descriptionClass}`}>
                          {student.email}
                        </p>
                      </div>

                      <span
                        className={`hidden text-xs sm:block ${
                          isDark ? "text-slate-500" : "text-slate-400"
                        }`}
                      >
                        {student.registered_at
                          ? new Date(student.registered_at).toLocaleDateString(
                              "en-IN",
                            )
                          : ""}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
