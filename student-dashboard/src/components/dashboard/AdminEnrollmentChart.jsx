import { useEffect, useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  TrendingUp,
  Users,
  RefreshCw,
  AlertCircle,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

function getLast12Months() {
  const months = [];
  const currentDate = new Date();

  for (let i = 11; i >= 0; i--) {
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - i,
      1,
    );

    months.push({
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        "0",
      )}`,
      month: date.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      }),
      fullMonth: date.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
      total: 0,
    });
  }

  return months;
}

export default function AdminEnrollmentChart() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [rawAnalytics, setRawAnalytics] = useState([]);
  const [timeRange, setTimeRange] = useState("12"); // "6" or "12"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchAnalytics = async () => {
      try {
        setError("");

        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/admin/student-enrollment-analytics",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error("Failed to load enrollment analytics.");
        }

        const data = await response.json();
        const monthlyData = data.analytics || [];

        const monthMap = new Map(
          monthlyData.map((item) => [
            String(item.month).slice(0, 7),
            Number(item.total),
          ]),
        );

        const formattedData = getLast12Months().map((item) => ({
          ...item,
          total: monthMap.get(item.key) || 0,
        }));

        setRawAnalytics(formattedData);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Enrollment analytics error:", err);
          setError("Unable to load enrollment analytics.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => controller.abort();
  }, []);

  const displayData = useMemo(() => {
    if (timeRange === "6") {
      return rawAnalytics.slice(-6);
    }
    return rawAnalytics;
  }, [rawAnalytics, timeRange]);

  const totalEnrollments = useMemo(
    () => displayData.reduce((sum, item) => sum + item.total, 0),
    [displayData],
  );

  const peakEnrollment = useMemo(
    () => Math.max(...displayData.map((d) => d.total), 0),
    [displayData],
  );

  const currentMonth = displayData[displayData.length - 1];
  const previousMonth = displayData[displayData.length - 2];

  const monthlyChange = useMemo(() => {
    if (!previousMonth || previousMonth.total === 0) {
      if (currentMonth && currentMonth.total > 0) return 100;
      return null;
    }
    return Math.round(
      ((currentMonth.total - previousMonth.total) / previousMonth.total) * 100,
    );
  }, [currentMonth, previousMonth]);

  const cardClass = isDark
    ? "bg-slate-800/90 border-slate-700/80 shadow-slate-950/20"
    : "bg-white border-slate-200/90 shadow-slate-100";

  const headingClass = isDark ? "text-slate-100" : "text-slate-900";
  const mutedClass = isDark ? "text-slate-400" : "text-slate-500";

  // Polished custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div
          className={`px-4 py-3 rounded-xl shadow-xl border backdrop-blur-md transition-all ${
            isDark
              ? "bg-slate-900/95 border-slate-700 text-white shadow-black/40"
              : "bg-white/95 border-slate-200 text-slate-800 shadow-slate-300/40"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-500 dark:text-blue-400 mb-1">
            <Calendar size={13} />
            <span>{data.fullMonth || label}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight">
              {payload[0].value.toLocaleString("en-IN")}
            </span>
            <span className={`text-xs ${mutedClass}`}>new students</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section
      className={`rounded-2xl border shadow-sm p-6 sm:p-7 transition-all duration-300 relative overflow-hidden h-full flex flex-col justify-between ${cardClass}`}
    >
      {/* Subtle decorative background ambient glow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 dark:opacity-10 bg-blue-500"
        aria-hidden="true"
      />

      <div className="flex flex-col flex-1 min-h-0">
        {/* Header section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${
                isDark
                  ? "bg-gradient-to-br from-blue-500/20 to-indigo-500/10 text-blue-400 border border-blue-500/20"
                  : "bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 border border-blue-100"
              }`}
            >
              <TrendingUp size={22} />
            </div>

            <div>
              <h2 className={`text-lg font-bold tracking-tight ${headingClass}`}>
                Student Enrollment Analytics
              </h2>
              <p className={`text-xs sm:text-sm mt-0.5 ${mutedClass}`}>
                Registration momentum and trends over time
              </p>
            </div>
          </div>

          {/* Range switcher & summary stat */}
          <div className="flex items-center flex-wrap gap-2.5">
            {/* 6M / 12M toggle */}
            <div
              className={`inline-flex items-center p-1 rounded-xl border text-xs font-medium ${
                isDark
                  ? "bg-slate-900/60 border-slate-700/80"
                  : "bg-slate-100/90 border-slate-200"
              }`}
            >
              <button
                type="button"
                onClick={() => setTimeRange("6")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  timeRange === "6"
                    ? isDark
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-white text-blue-600 shadow-sm font-semibold"
                    : isDark
                      ? "text-slate-400 hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                }`}
              >
                6 Months
              </button>
              <button
                type="button"
                onClick={() => setTimeRange("12")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  timeRange === "12"
                    ? isDark
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-white text-blue-600 shadow-sm font-semibold"
                    : isDark
                      ? "text-slate-400 hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                }`}
              >
                12 Months
              </button>
            </div>

            {/* Quick Stat Pill */}
            {!loading && !error && (
              <div
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-1.5 border ${
                  isDark
                    ? "bg-slate-900/40 border-slate-700/60"
                    : "bg-slate-50 border-slate-200/80"
                }`}
              >
                <div className="p-1 rounded-md bg-blue-500/10 text-blue-500">
                  <Users size={16} />
                </div>
                <div className="leading-tight">
                  <span className={`text-sm font-bold block ${headingClass}`}>
                    {totalEnrollments.toLocaleString("en-IN")}
                  </span>
                  <span
                    className={`text-[10px] uppercase font-semibold tracking-wider ${mutedClass}`}
                  >
                    Total
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Chart Canvas Area */}
        {loading ? (
          <div className="flex-1 min-h-[300px] flex flex-col items-center justify-center">
            <RefreshCw
              size={26}
              className={`animate-spin ${
                isDark ? "text-blue-400" : "text-blue-600"
              }`}
            />
            <p className={`text-sm mt-3 ${mutedClass}`}>
              Loading enrollment data...
            </p>
          </div>
        ) : error ? (
          <div className="flex-1 min-h-[300px] flex flex-col items-center justify-center text-center">
            <AlertCircle size={30} className="text-red-500 mb-3" />
            <p className={`text-sm font-medium ${headingClass}`}>{error}</p>
            <p className={`text-xs mt-2 ${mutedClass}`}>
              Check your backend server and API endpoint.
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-[300px] w-full pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={displayData}
                margin={{ top: 12, right: 12, left: -14, bottom: 4 }}
              >
                <defs>
                  {/* Subtle, premium vibrant gradient */}
                  <linearGradient
                    id="enrollmentGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={isDark ? "#3b82f6" : "#2563eb"}
                      stopOpacity={isDark ? 0.45 : 0.28}
                    />
                    <stop
                      offset="95%"
                      stopColor={isDark ? "#6366f1" : "#3b82f6"}
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? "#334155" : "#f1f5f9"}
                  strokeOpacity={isDark ? 0.7 : 1}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: isDark ? "#94a3b8" : "#64748b",
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                  dy={8}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: isDark ? "#94a3b8" : "#64748b",
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                  dx={-4}
                />

                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{
                    stroke: isDark ? "#475569" : "#cbd5e1",
                    strokeWidth: 1.5,
                    strokeDasharray: "4 4",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="total"
                  stroke={isDark ? "#60a5fa" : "#2563eb"}
                  strokeWidth={2.5}
                  fill="url(#enrollmentGradient)"
                  activeDot={{
                    r: 6,
                    stroke: isDark ? "#1e293b" : "#ffffff",
                    strokeWidth: 2.5,
                    fill: isDark ? "#60a5fa" : "#2563eb",
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Bottom Insights Footer */}
      {!loading && !error && (
        <div
          className={`mt-4 pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs relative z-10 ${
            isDark ? "border-slate-700/80" : "border-slate-100"
          }`}
        >
          <div className="flex items-center gap-4">
            <span className={`flex items-center gap-1.5 ${mutedClass}`}>
              <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
              Peak:{" "}
              <strong className={headingClass}>
                {peakEnrollment} enrollments
              </strong>
            </span>
            <span className={mutedClass}>
              Registration date-based telemetry
            </span>
          </div>

          {monthlyChange !== null && (
            <span
              className={`inline-flex items-center gap-1 font-semibold px-2.5 py-1 rounded-lg ${
                monthlyChange >= 0
                  ? isDark
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                  : isDark
                    ? "bg-rose-500/15 text-rose-400 border border-rose-500/20"
                    : "bg-rose-50 text-rose-700 border border-rose-200/60"
              }`}
            >
              {monthlyChange >= 0 ? (
                <ArrowUpRight size={14} />
              ) : (
                <ArrowDownRight size={14} />
              )}
              {monthlyChange > 0 ? "+" : ""}
              {monthlyChange}% from last month
            </span>
          )}
        </div>
      )}
    </section>
  );
}
