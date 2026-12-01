import { Outlet } from "react-router-dom";
import DashboardLayout from "../layout/DashboardLayout";
import PlacementSidebar from "../components/PlacementSidebar";

export default function PlacementDashboard() {
  return (
    <DashboardLayout sidebar={PlacementSidebar}>
      <Outlet />
    </DashboardLayout>
  );
}
