import { Outlet } from "react-router-dom";
import DashboardLayout from "../../layout/DashboardLayout";
import AdminSidebar from "../../components/AdminSidebar";

export default function AdminDashboard() {
  return (
    <DashboardLayout sidebar={AdminSidebar}>
      <Outlet />
    </DashboardLayout>
  );
}
