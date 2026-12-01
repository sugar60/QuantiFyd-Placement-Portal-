import { Outlet } from "react-router-dom";
import DashboardLayout from "../layout/DashboardLayout";
import FacultySidebar from "../components/FacultySidebar";

export default function FacultyDashboard() {
  return (
    <DashboardLayout sidebar={FacultySidebar}>
      <Outlet />
    </DashboardLayout>
  );
}
