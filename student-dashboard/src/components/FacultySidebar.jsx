import {
  House,
  Users,
  BookOpen,
  ClipboardList,
  FileCheck,
  Calendar,
  User,
  Settings,
  LogOut,
  X,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

export default function FacultySidebar({ isOpen, setIsOpen, isCollapsed }) {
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
      path: "/faculty",
    },
    {
      title: "Students",
      Icon: Users,
      path: "/faculty/students",
    },
    {
      title: "Courses",
      Icon: BookOpen,
      path: "/faculty/courses",
    },
    {
      title: "Assessments",
      Icon: ClipboardList,
      path: "/faculty/assessments",
    },
    {
      title: "Verification",
      Icon: FileCheck,
      path: "/faculty/documents",
    },
    {
      title: "Events",
      Icon: Calendar,
      path: "/faculty/events",
    },
    {
      title: "Profile",
      Icon: User,
      path: "/faculty/profile",
    },
    {
      title: "Settings",
      Icon: Settings,
      path: "/faculty/settings",
    },
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out md:relative flex flex-col shrink-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } md:translate-x-0 ${
        isCollapsed
          ? "w-64 px-5 py-6 md:w-20 md:px-3"
          : "w-64 lg:w-68 px-5 py-6"
      } ${
        isDark
          ? "bg-slate-900 border-r border-slate-800 text-slate-100"
          : "bg-white border-r border-slate-200 text-slate-800 shadow-xl"
      }`}
    >
      {/* Brand Header */}
      <div
        className={`mb-8 flex flex-col relative items-start ${isCollapsed ? "md:items-center" : ""}`}
      >
        <div
          className={`flex items-center w-full justify-between ${isCollapsed ? "md:justify-center" : ""}`}
        >
          {isCollapsed && (
            <div className="hidden md:flex flex-col items-center justify-center">
              <span
                className={`text-2xl font-black tracking-wider ${isDark ? "text-slate-100" : "text-slate-800"} select-none`}
              >
                Q
              </span>
              <span className="text-[9px] font-bold tracking-tighter text-sky-400 uppercase mt-0.5">
                FAC
              </span>
            </div>
          )}

          <div
            className={`flex items-center justify-between w-full ${
              isCollapsed ? "md:hidden" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <h1
                className={`text-2xl font-extrabold ${isDark ? "text-slate-100" : "text-slate-800"} tracking-tight`}
              >
                QuantiFyd
              </h1>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isDark
                    ? "bg-slate-800 text-sky-400 border border-slate-700"
                    : "bg-sky-500/15 text-sky-600 border border-sky-400/30"
                }`}
              >
                FACULTY
              </span>
            </div>

            <button
              type="button"
              aria-label="Close sidebar"
              className={`md:hidden p-2 rounded-lg -mr-2 transition-colors ${
                isDark
                  ? "text-slate-300 hover:bg-slate-800 hover:text-white"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
              onClick={() => setIsOpen(false)}
            >
              <X size={22} />
            </button>
          </div>
        </div>

        <p
          className={`text-xs mt-2.5 leading-relaxed truncate max-w-full ${
            isCollapsed ? "md:hidden" : ""
          } ${isDark ? "text-slate-400" : "text-slate-600"}`}
        >
          Faculty Portal • UPES × QuantiFyd
        </p>
      </div>

      {/* Nav Menu */}
      <div className="space-y-1.5 flex-1 overflow-y-auto overflow-x-hidden">
        {menuItems.map((item) => {
          const Icon = item.Icon;
          return (
            <NavLink
              key={item.title}
              to={item.path}
              end={item.path === "/faculty"}
              onClick={() => setIsOpen(false)}
              title={isCollapsed ? item.title : undefined}
              className={({ isActive }) => `
                flex items-center rounded-xl font-medium text-sm transition-all duration-200 group relative
                ${
                  isCollapsed
                    ? "justify-start gap-3.5 w-full px-4 py-2.5 md:justify-center md:p-2.5"
                    : "justify-start gap-3.5 w-full px-4 py-2.5"
                }
                ${
                  isActive
                    ? "bg-sky-600 text-white shadow-md shadow-sky-900/25"
                    : isDark
                      ? "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }
              `}
            >
              <Icon size={19} className="shrink-0" />
              <span
                className={`whitespace-nowrap truncate ${
                  isCollapsed ? "md:hidden" : ""
                }`}
              >
                {item.title}
              </span>

              {/* Hover Tooltip when collapsed on desktop */}
              {isCollapsed && (
                <span className="fixed left-20 ml-2 hidden md:group-hover:block z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xl dark:bg-slate-800 dark:border dark:border-slate-700 pointer-events-none">
                  {item.title}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Logout Button */}
      <div
        className={`pt-4 mt-auto border-t ${
          isDark ? "border-slate-800" : "border-slate-200"
        } ${isCollapsed ? "md:flex md:justify-center" : ""}`}
      >
        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? "Logout" : undefined}
          className={`flex items-center rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer group relative ${
            isCollapsed
              ? "justify-start gap-3 px-4 py-2.5 w-full md:justify-center md:p-2.5"
              : "justify-start gap-3 px-4 py-2.5 w-full"
          } ${
            isDark
              ? "text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
              : "text-slate-700 hover:bg-rose-500/10 hover:text-rose-600"
          }`}
        >
          <LogOut size={19} className="shrink-0" />
          <span className={isCollapsed ? "md:hidden" : ""}>Logout</span>

          {isCollapsed && (
            <span className="fixed left-20 ml-2 hidden md:group-hover:block z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xl dark:bg-slate-800 dark:border dark:border-slate-700 pointer-events-none">
              Logout
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
