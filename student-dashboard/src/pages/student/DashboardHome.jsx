import WelcomeBanner from "../../components/dashboard/WelcomeBanner";
import StatCard from "../../components/dashboard/StatCard";
import { useOutletContext } from "react-router-dom";
import RecentActivities from "../../components/dashboard/RecentActivities";
import PrdmScore from "../../components/dashboard/PrdmScore";
import UpcomingTasks from "../../components/dashboard/UpcomingTasks";
import UploadDocuments from "../../components/dashboard/UploadDocuments";
import QuickActions from "../../components/dashboard/QuickActions";
import { useEffect, useState } from "react";
import { BookOpen, ChartColumn, GraduationCap, Flame } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function DashboardHome() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [courses, setCourses] = useState([]);
  const [assessments, setAssessments] = useState([]);

  useEffect(() => {
    const getCourses = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          "http://localhost:5000/api/student/courses",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        const data = await response.json();
        if (response.ok) {
          setCourses(data.courses || []);
        }
      } catch (err) {
        console.error("Student courses error:", err);
      }
    };
    getCourses();
  }, []);

  useEffect(() => {
    const getAssessments = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          "http://localhost:5000/api/student/assessments",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        const data = await response.json();
        if (response.ok) {
          setAssessments(data || []);
        }
      } catch (err) {
        console.error("Student assessments error:", err);
      }
    };
    getAssessments();
  }, []);

  const { user, streak } = useOutletContext();

  const stats = [
    {
      title: "Daily Streak",
      value: streak?.current_streak ?? 0,
      valueColor: isDark ? "text-orange-400" : "text-orange-500",
      subtitle: `Longest: ${streak?.longest_streak ?? 0} days`,
      iconBg: "bg-orange-500",
      badgeClass: isDark
        ? "bg-orange-500/20 text-orange-300 border border-orange-400/30"
        : "bg-orange-100 text-orange-600 border border-orange-200",
      icon: <Flame size={28} />,
    },
    {
      title: "Courses Enrolled",
      value: courses.filter((course) => course.status === "enrolled").length,
      valueColor: isDark ? "text-blue-400" : "text-blue-600",
      subtitle: "Currently learning",
      iconBg: "bg-blue-600",
      badgeClass: isDark
        ? "bg-blue-500/20 text-blue-300 border border-blue-400/30"
        : "bg-blue-100 text-blue-600 border border-blue-200",
      icon: <BookOpen size={28} />,
    },
    {
      title: "Assessments",
      value: assessments.length,
      valueColor: isDark ? "text-emerald-400" : "text-green-600",
      subtitle: "Ready to take",
      iconBg: "bg-emerald-600",
      badgeClass: isDark
        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
        : "bg-green-100 text-green-600 border border-green-200",
      icon: <ChartColumn size={28} />,
    },
    {
      title: "Courses Completed",
      value: courses.filter((course) => course.status === "completed").length,
      valueColor: isDark ? "text-violet-400" : "text-violet-600",
      subtitle: "Completed",
      iconBg: "bg-violet-600",
      badgeClass: isDark
        ? "bg-violet-500/20 text-violet-300 border border-violet-400/30"
        : "bg-violet-100 text-violet-600 border border-violet-200",
      icon: <GraduationCap size={28} />,
    },
  ];

  return (
    <div
      className={`space-y-6 transition-colors duration-300 ${
        isDark ? "text-slate-100" : "text-slate-800"
      }`}
    >
      {user && (
        <p
          className={`text-xs font-medium ${
            isDark ? "text-slate-400" : "text-slate-400"
          }`}
        >
          Logged in as{" "}
          <span
            className={`font-semibold ${
              isDark ? "text-slate-200" : "text-slate-600"
            }`}
          >
            {user.email}
          </span>
        </p>
      )}

      <WelcomeBanner name={user?.name} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            subtitle={stat.subtitle}
            valueColor={stat.valueColor}
            iconBg={stat.iconBg}
            icon={stat.icon}
            badgeClass={stat.badgeClass}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div>
          <PrdmScore />
        </div>
        <div>
          <RecentActivities />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <UpcomingTasks />
        <UploadDocuments />
      </div>

      <div>
        <QuickActions />
      </div>
    </div>
  );
}
