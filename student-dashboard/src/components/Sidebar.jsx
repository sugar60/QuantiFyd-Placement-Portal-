import {
  User,
  Settings,
  LogOut,
  ClipboardList,
  Upload,
  ChartBar,
  GraduationCap,
  Calendar,
  House,
  X,
  ChartColumn,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

export default function Sidebar({ isOpen, setIsOpen, isCollapsed }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/", { replace: true });
  };

  const menuItems = [
    {
      title: "Dashboard",
      Icon: House,
      path: "/student",
    },
    {
      title: "PRDM Score",
      Icon: ChartBar,
      path: "/student/prdm",
    },
    {
      title: "My Activities",
      Icon: ClipboardList,
      path: "/student/activities",
    },
    {
      title: "Upload Documents",
      Icon: Upload,
      path: "/student/upload",
    },
    {
      title: "Courses",
      Icon: GraduationCap,
      path: "/student/courses",
    },
    {
      title: "Assessment",
      Icon: ChartColumn,
      path: "/student/assessment",
    },
    {
      title: "Events",
      Icon: Calendar,
      path: "/student/events",
    },
    {
      title: "Profile",
      Icon: User,
      path: "/student/profile",
    },
    {
      title: "Settings",
      Icon: Settings,
      path: "/student/settings",
    },
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out md:relative flex flex-col shrink-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } md:translate-x-0 ${
        isCollapsed ? "w-20 px-3 py-6" : "w-64 lg:w-68 px-5 py-6"
      } ${
        isDark
          ? "bg-slate-900 border-r border-slate-800 text-slate-100"
          : "bg-blue-600 text-white shadow-xl"
      }`}
    >
      {/* Brand Header */}
      <div
        className={`mb-8 flex flex-col relative ${isCollapsed ? "items-center" : "items-start"}`}
      >
        <div
          className={`flex items-center w-full ${isCollapsed ? "justify-center" : "justify-between"}`}
        >
          {isCollapsed ? (
            <div className="flex flex-col items-center justify-center">
              <span className="text-2xl font-black tracking-wider text-white select-none">
                Q
              </span>
              <span className="text-[9px] font-bold tracking-tighter text-blue-200 dark:text-blue-400 uppercase mt-0.5">
                STU
              </span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  QuantiFyd
                </h1>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isDark
                      ? "bg-blue-950 text-blue-400 border border-blue-800"
                      : "bg-white/20 text-white"
                  }`}
                >
                  STUDENT
                </span>
              </div>

              <button
                type="button"
                aria-label="Close sidebar"
                className={`md:hidden p-2 rounded-lg -mr-2 transition-colors ${
                  isDark
                    ? "text-slate-300 hover:bg-slate-800 hover:text-white"
                    : "text-white hover:bg-blue-700"
                }`}
                onClick={() => setIsOpen(false)}
              >
                <X size={22} />
              </button>
            </>
          )}
        </div>

        {!isCollapsed && (
          <p
            className={`text-xs mt-2.5 leading-relaxed truncate max-w-full ${
              isDark ? "text-slate-400" : "text-blue-100/90"
            }`}
          >
            Student Portal • UPES × QuantiFyd
          </p>
        )}
      </div>

      {/* Nav Menu */}
      <div className="space-y-1.5 flex-1 overflow-y-auto overflow-x-hidden">
        {menuItems.map((item) => {
          const Icon = item.Icon;
          return (
            <NavLink
              key={item.title}
              to={item.path}
              end={item.path === "/student"}
              onClick={() => setIsOpen(false)}
              title={isCollapsed ? item.title : undefined}
              className={({ isActive }) => `
                flex items-center rounded-xl font-medium text-sm transition-all duration-200 group relative
                ${isCollapsed ? "justify-center p-2.5" : "justify-start gap-3.5 w-full px-4 py-2.5"}
                ${
                  isActive
                    ? isDark
                      ? "bg-blue-600 text-white shadow-md shadow-blue-950/50"
                      : "bg-white text-blue-600 shadow-md"
                    : isDark
                      ? "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
                      : "text-blue-100 hover:bg-blue-700/80 hover:text-white"
                }
              `}
            >
              <Icon size={20} className="shrink-0" />
              {!isCollapsed && (
                <span className="whitespace-nowrap truncate">{item.title}</span>
              )}

              {/* Hover Tooltip when collapsed */}
              {isCollapsed && (
                <span className="fixed left-20 ml-2 hidden group-hover:block z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xl dark:bg-slate-800 dark:border dark:border-slate-700 pointer-events-none">
                  {item.title}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Logout */}
      <div
        className={`pt-4 mt-auto border-t border-blue-500/30 dark:border-slate-50/30 ${
          isCollapsed ? "flex justify-center" : ""
        }`}
      >
        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? "Logout" : undefined}
          className={`flex items-center rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer group relative ${
            isCollapsed
              ? "justify-center p-2.5 w-full"
              : "justify-start gap-3 px-4 py-2.5 w-full"
          } ${
            isDark
              ? "text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
              : "text-blue-100 hover:bg-blue-750/80 hover:text-white"
          }`}
        >
          <LogOut size={20} className="shrink-0" />
          {!isCollapsed && <span>Logout</span>}

          {isCollapsed && (
            <span className="fixed left-20 ml-2 hidden group-hover:block z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xl dark:bg-slate-800 dark:border dark:border-slate-700 pointer-events-none">
              Logout
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
