import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export default function ProtectedRoute() {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  try {
    jwtDecode(token);

    return <Outlet />;
  } catch (error) {
    localStorage.removeItem("token");

    return <Navigate to="/" replace />;
  }
}
