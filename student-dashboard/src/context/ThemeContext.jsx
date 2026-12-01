import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const ThemeContext = createContext();

const DEFAULT_THEME = "light";

const getSavedTheme = (role) => {
  return localStorage.getItem(`theme_${role}`) || DEFAULT_THEME;
};

export function ThemeProvider({ children }) {
  const [currentRole, setCurrentRoleState] = useState("default");

  const [themes, setThemes] = useState(() => {
    // One-time migration: reset the old student preference to Light Mode.
    if (!localStorage.getItem("student_theme_initialized")) {
      localStorage.setItem("theme_student", "light");
      localStorage.setItem("student_theme_initialized", "true");
    }

    return {
      admin: getSavedTheme("admin"),
      student: getSavedTheme("student"),
      faculty: getSavedTheme("faculty"),
      placement: getSavedTheme("placement"),
      default: localStorage.getItem("theme") || DEFAULT_THEME,
    };
  });

  const theme = themes[currentRole] || DEFAULT_THEME;

  // Set the active dashboard role.
  const setCurrentRole = useCallback((role) => {
    setCurrentRoleState(role);
  }, []);

  // Save the active role's theme and apply it to the document.
  useEffect(() => {
    localStorage.setItem(`theme_${currentRole}`, theme);

    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme, currentRole]);

  // Update only the active role's theme.
  const setTheme = useCallback(
    (newTheme) => {
      if (newTheme !== "light" && newTheme !== "dark") {
        return;
      }

      setThemes((prev) => ({
        ...prev,
        [currentRole]: newTheme,
      }));
    },
    [currentRole],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        currentRole,
        setCurrentRole,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
