import { Users, BookOpen, ClipboardList, GraduationCap } from "lucide-react";
import AdminWelcome from "../../components/dashboard/AdminWelcome";
import AdminStatCard from "../../components/dashboard/AdminStatCard";
import AdminRecentActivity from "../../components/dashboard/AdminRecentActivity";
import AdminOverview from "../../components/dashboard/AdminOverview";
import AdminEnrollmentChart from "../../components/dashboard/AdminEnrollmentChart";
import AdminDocumentOverview from "../../components/dashboard/AdminDocumentOverview";
import AdminStudentPerformance from "../../components/dashboard/AdminStudentPerformance";
import AdminQuickActions from "../../components/dashboard/AdminQuickActions";
import { useEffect, useState } from "react";

export default function AdminHome() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    totalAssessments: 0,
    totalFaculty: 0,
  });

  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:5000/api/admin/stats", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch statistics");
        }

        setStats(data.stats);
      } catch (error) {
        console.log("Admin stats error:", error);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* 1. Welcome & Greeting Banner */}
      <AdminWelcome />

      {/* 2. Primary KPI Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <AdminStatCard
          title="Total Students"
          value={loadingStats ? "..." : stats.totalStudents}
          description="Registered students"
          Icon={Users}
          color="blue"
          trend=""
          trendUp={true}
        />

        <AdminStatCard
          title="Total Courses"
          value={loadingStats ? "..." : stats.totalCourses}
          description="Available courses"
          Icon={BookOpen}
          color="blue"
          trend=""
          trendUp={true}
        />

        <AdminStatCard
          title="Assessments"
          value={loadingStats ? "..." : stats.totalAssessments}
          description="Active assessments"
          Icon={ClipboardList}
          color="blue"
          trend=""
          trendUp={true}
        />

        <AdminStatCard
          title="Faculty"
          value={loadingStats ? "..." : stats.totalFaculty}
          description="Registered faculty"
          Icon={GraduationCap}
          color="blue"
          trend=""
          trendUp={true}
        />
      </div>

      {/* 3. Analytics & Operational Dual Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Main Growth Trajectory Chart (7 cols on XL) */}
        <div className="xl:col-span-7 flex flex-col">
          <AdminEnrollmentChart />
        </div>

        {/* Verification Pipeline (5 cols on XL) */}
        <div className="xl:col-span-5 flex flex-col">
          <AdminDocumentOverview />
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-7 flex flex-col">
          <AdminStudentPerformance />
        </div>

        <div className="xl:col-span-5 flex flex-col">
          <AdminQuickActions />
        </div>
      </div>

      {/* 4. Portal Activity & Resource Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Realtime Stream of Events (7 cols on LG) */}
        <div className="lg:col-span-7 flex flex-col">
          <AdminRecentActivity />
        </div>

        {/* Directory Categorization & Quick Access (5 cols on LG) */}
        <div className="lg:col-span-5 flex flex-col">
          <AdminOverview stats={stats} loadingStats={loadingStats} />
        </div>
      </div>
    </div>
  );
}
