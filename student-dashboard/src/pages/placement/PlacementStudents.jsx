import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Award,
  CheckCircle,
  Mail,
  Download,
  LoaderCircle,
  FileCheck2,
  BookOpen,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const API_BASE = "http://localhost:5000";

export default function PlacementStudents() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [readinessFilter, setReadinessFilter] = useState("all");

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/api/placement/students`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.students) {
          setStudents(data.students);
        }
      } catch (err) {
        console.error("Fetch placement students error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const cardBg = isDark
    ? "bg-slate-800 border-slate-700 shadow-xs"
    : "bg-white border-slate-200/80 shadow-xs";
  const textHead = isDark ? "text-slate-100" : "text-slate-800";
  const textSub = isDark ? "text-slate-400" : "text-slate-500";

  const filtered = students.filter((s) => {
    const matchesSearch =
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      readinessFilter === "all" || s.readinessStatus === readinessFilter;

    return matchesSearch && matchesFilter;
  });

  const exportCSV = () => {
    if (filtered.length === 0) return;
    const headers = ["Name,Email,PRDM Score,Readiness Tier,Courses Completed,Verified Credentials\n"];
    const rows = filtered.map(
      (s) =>
        `"${s.name}","${s.email}",${s.prdmScore},"${s.readinessStatus}",${s.completedCourses},${s.verifiedDocuments}`,
    );
    const blob = new Blob([headers.concat(rows.join("\n"))], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `placement_shortlist_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className={`max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${textHead}`}>
            Candidate Shortlisting
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${textSub}`}>
            Filter and nominate students based on PRDM composite placement
            scores and verified credentials.
          </p>
        </div>

        {/* Filters & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={readinessFilter}
            onChange={(e) => setReadinessFilter(e.target.value)}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border outline-none cursor-pointer transition ${
              isDark
                ? "bg-slate-800 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-800"
            }`}
          >
            <option value="all">All Readiness Bands</option>
            <option value="High Readiness">High Readiness (&ge;75 pts)</option>
            <option value="Moderate Readiness">
              Moderate Readiness (50-74 pts)
            </option>
            <option value="Needs Training">Needs Training (&lt;50 pts)</option>
          </select>

          <div className="relative w-full sm:w-60">
            <Search
              size={17}
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textSub}`}
            />
            <input
              type="text"
              placeholder="Search candidate..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl border outline-none transition ${
                isDark
                  ? "bg-slate-800 border-slate-700 text-slate-100 focus:border-indigo-500"
                  : "bg-white border-slate-200 text-slate-800 focus:border-indigo-600"
              }`}
            />
          </div>

          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition"
            title="Download CSV"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Candidates Table */}
      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        {loading ? (
          <div className="text-center py-16">
            <LoaderCircle
              size={28}
              className="mx-auto mb-2 animate-spin text-indigo-500"
            />
            <p className={`text-sm ${textSub}`}>Loading candidate pool...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users size={36} className="mx-auto mb-2 text-slate-400" />
            <p className={`text-sm font-medium ${textHead}`}>
              No candidates match criteria
            </p>
            <p className={`text-xs mt-1 ${textSub}`}>
              Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className={`text-xs uppercase font-semibold border-b ${
                  isDark
                    ? "bg-slate-750/70 border-slate-700 text-slate-300"
                    : "bg-slate-50 border-slate-100 text-slate-600"
                }`}
              >
                <tr>
                  <th className="py-3.5 px-5">Candidate</th>
                  <th className="py-3.5 px-5">PRDM Score</th>
                  <th className="py-3.5 px-5">Readiness Tier</th>
                  <th className="py-3.5 px-5">Completed Courses</th>
                  <th className="py-3.5 px-5">Verified Certs</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  isDark ? "divide-slate-700" : "divide-slate-100"
                }`}
              >
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    className={`transition-colors ${
                      isDark ? "hover:bg-slate-750/50" : "hover:bg-slate-50/80"
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                            isDark
                              ? "bg-indigo-950 text-indigo-400 border border-indigo-800"
                              : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                          }`}
                        >
                          {s.name?.charAt(0).toUpperCase() || "S"}
                        </div>
                        <div>
                          <p className={`font-semibold ${textHead}`}>{s.name}</p>
                          <p className={`text-xs ${textSub}`}>{s.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400">
                        <Award size={15} />
                        <span>{s.prdmScore} pts</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-5">
                      {s.readinessStatus === "High Readiness" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border dark:border-emerald-800">
                          <CheckCircle size={13} />
                          High Readiness
                        </span>
                      ) : s.readinessStatus === "Moderate Readiness" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 dark:border dark:border-amber-800">
                          Moderate
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 dark:border dark:border-rose-800">
                          Needs Training
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-5 text-slate-700 dark:text-slate-300 font-medium">
                      <span className="flex items-center gap-1">
                        <BookOpen size={14} className="text-slate-400" />
                        {s.completedCourses} courses
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-slate-700 dark:text-slate-300 font-medium">
                      <span className="flex items-center gap-1">
                        <FileCheck2 size={14} className="text-slate-400" />
                        {s.verifiedDocuments} certs
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
