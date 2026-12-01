import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useTheme } from "../context/ThemeContext";
import DashboardFooter from "../components/dashboard/DashboardFooter";

export default function DashboardLayout({
  children,
  sidebar: SidebarComponent = Sidebar,
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem("sidebar_collapsed") === "true";
  });

  const location = useLocation();
  const { theme, setCurrentRole } = useTheme();

  const toggleDesktopCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sidebar_collapsed", String(next));
      return next;
    });
  };

  useEffect(() => {
    const path = location.pathname;

    let role = "default";

    if (path.startsWith("/admin")) {
      role = "admin";
    } else if (path.startsWith("/student")) {
      role = "student";
    } else if (path.startsWith("/faculty")) {
      role = "faculty";
    } else if (path.startsWith("/placement")) {
      role = "placement";
    }

    setCurrentRole(role);
  }, [location.pathname, setCurrentRole]);

  return (
    <div
      className={`relative flex h-screen transition-colors duration-300 ${
        theme === "dark"
          ? "bg-slate-900 text-white"
          : "bg-slate-100 text-slate-800"
      }`}
    >
      {/* Mobile backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <SidebarComponent
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      <div className="flex w-full flex-1 flex-col overflow-hidden min-w-0">
        <Navbar
          toggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          toggleCollapse={toggleDesktopCollapse}
          isCollapsed={isCollapsed}
        />

        <main
          className={`flex-1 overflow-y-auto p-4 transition-colors duration-300 md:p-8 ${
            theme === "dark" ? "bg-slate-900" : "bg-slate-100"
          }`}
        >
          {children}
        </main>
        <DashboardFooter />
      </div>
    </div>
  );
}
