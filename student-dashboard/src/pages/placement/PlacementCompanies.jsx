import { useEffect, useState } from "react";
import {
  Building2,
  Search,
  Plus,
  Trash2,
  CheckCircle,
  X,
  MapPin,
  ExternalLink,
  Award,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const API_BASE = "http://localhost:5000";

export default function PlacementCompanies() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Add Company Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [tier, setTier] = useState("Tier 1 Partner");
  const [roles, setRoles] = useState("");
  const [hiringStatus, setHiringStatus] = useState("Actively Hiring");
  const [minPrdm, setMinPrdm] = useState("65");
  const [packageLpa, setPackageLpa] = useState("12-16 LPA");
  const [location, setLocation] = useState("Bengaluru / Pan-India");
  const [website, setWebsite] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/placement/companies`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.companies) {
        setCompanies(data.companies);
      }
    } catch (err) {
      console.error("Fetch companies error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleAddCompany = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim() || !roles.trim()) {
      setFormError("Company name and roles are required.");
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/placement/companies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          tier,
          roles: roles.trim(),
          hiringStatus,
          minPrdm: Number(minPrdm) || 60,
          packageLpa: packageLpa.trim(),
          location: location.trim(),
          website: website.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.message || "Failed to add company.");
        return;
      }

      setShowAddModal(false);
      setName("");
      setRoles("");
      showToast("Corporate partner added successfully.");
      await fetchCompanies();
    } catch (err) {
      console.error("Add company error:", err);
      setFormError("Network error while adding company.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCompany = async (id, compName) => {
    if (!window.confirm(`Are you sure you want to remove ${compName}?`)) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/placement/companies/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("Company removed successfully.");
        await fetchCompanies();
      }
    } catch (err) {
      console.error("Delete company error:", err);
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

  const filtered = companies.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.roles?.toLowerCase().includes(search.toLowerCase()) ||
      c.tier?.toLowerCase().includes(search.toLowerCase()) ||
      c.location?.toLowerCase().includes(search.toLowerCase()),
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
            Corporate Hiring Partners
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Recruiter partnerships, compensation tiers, and minimum PRDM score
            thresholds.
          </p>
        </div>

        <button
          onClick={() => {
            setFormError("");
            setShowAddModal(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus size={18} />
          <span>Add Corporate Partner</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative w-full sm:w-80">
        <Search
          size={18}
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
        />
        <input
          type="text"
          placeholder="Search company, tier, or role..."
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
          <p className={`text-sm ${textSub}`}>Loading corporate partners...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${cardBg}`}>
          <Building2 size={36} className="mx-auto mb-2 text-slate-400" />
          <p className={`text-sm font-medium ${textHead}`}>
            No companies found
          </p>
          <p className={`text-xs mt-1 ${textSub}`}>
            Click "Add Corporate Partner" to register a new recruiter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((comp) => (
            <div
              key={comp.id}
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
                    {comp.tier}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle size={13} />
                      {comp.hiringStatus}
                    </span>
                    <button
                      onClick={() => handleDeleteCompany(comp.id, comp.name)}
                      className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                      title="Remove partner"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <h3 className={`text-base font-bold ${textHead}`}>
                    {comp.name}
                  </h3>
                  {comp.website && (
                    <a
                      href={comp.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-500 hover:text-indigo-600 shrink-0 mt-0.5"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>

                <p
                  className={`text-xs mt-2 line-clamp-2 leading-relaxed ${textSub}`}
                >
                  <strong className="font-semibold text-slate-700 dark:text-slate-300">
                    Roles:{" "}
                  </strong>
                  {comp.roles}
                </p>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <MapPin size={12} className="text-rose-500" />
                    {comp.location || "Pan-India"}
                  </span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {comp.packageLpa || "Competitive"}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between text-xs font-medium">
                <span className="text-slate-500 dark:text-slate-400">
                  Cut-off Eligibility:
                </span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  Min {comp.minPrdm} PRDM Pts
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Company Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div
            className={`w-full max-w-lg rounded-2xl shadow-xl p-6 space-y-4 ${modalBg}`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Add Corporate Partner</h2>
              <button
                onClick={() => setShowAddModal(false)}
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

            <form onSubmit={handleAddCompany} className="space-y-3.5">
              <div>
                <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google India"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                    Tier Category
                  </label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value)}
                    className={`w-full px-3 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  >
                    <option value="Super Dream Tier">Super Dream Tier</option>
                    <option value="Marquee Tier">Marquee Tier</option>
                    <option value="Dream Tier">Dream Tier</option>
                    <option value="Tier 1 Partner">Tier 1 Partner</option>
                    <option value="Core Partner">Core Partner</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                    Hiring Status
                  </label>
                  <select
                    value={hiringStatus}
                    onChange={(e) => setHiringStatus(e.target.value)}
                    className={`w-full px-3 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  >
                    <option value="Actively Hiring">Actively Hiring</option>
                    <option value="Shortlisting">Shortlisting</option>
                    <option value="Drive Scheduled">Drive Scheduled</option>
                    <option value="Upcoming Season">Upcoming Season</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                  Target Roles *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SDE-1, Cloud DevOps, Product Analyst"
                  value={roles}
                  onChange={(e) => setRoles(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                    Min PRDM Cut-off
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={minPrdm}
                    onChange={(e) => setMinPrdm(e.target.value)}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                    Package Bracket
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 18-24 LPA"
                    value={packageLpa}
                    onChange={(e) => setPackageLpa(e.target.value)}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bengaluru / Remote"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${labelCls}`}>
                    Website / Portal URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://company.com"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${inputCls}`}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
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
                  {saving ? "Saving..." : "Add Partner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
