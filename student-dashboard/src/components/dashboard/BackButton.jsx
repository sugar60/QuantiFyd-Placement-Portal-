import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function BackButton({ to }) {
  const navigate = useNavigate();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className={`group flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full shadow-sm transition-all duration-300 mb-5 w-fit
        ${
          isDark
            ? "text-slate-300 bg-slate-800 border border-slate-700 hover:bg-slate-700 hover:text-blue-400 hover:border-blue-500 hover:shadow-md"
            : "text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-200 hover:shadow-md"
        }`}
    >
      <ArrowLeft
        size={18}
        className="transition-transform duration-300 group-hover:-translate-x-1"
      />

      <span>Back</span>
    </button>
  );
}
