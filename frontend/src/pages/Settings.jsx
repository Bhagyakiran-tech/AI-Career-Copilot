import { useEffect, useState } from "react";
import Sidebar from "../components/sidebar";
import Navbar from "../components/Navbar";

function Settings() {

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  useEffect(() => {

    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    localStorage.setItem("darkMode", darkMode);

  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((previous) => !previous);
  };

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">

      <Sidebar />

      <div className="flex-1 min-h-screen">

        <Navbar />

        <div className="p-8">

          <h1 className="text-4xl font-bold text-blue-700 dark:text-blue-400 mb-8">
            ⚙️ Settings
          </h1>

          <div className="max-w-3xl bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

            <h2 className="text-2xl font-bold mb-6">
              Appearance
            </h2>

            <div className="flex items-center justify-between">

              <div>

                <h3 className="text-lg font-semibold">
                  Dark Mode
                </h3>

                <p className="text-gray-500 dark:text-gray-300 mt-1">
                  Control the appearance of the AI Career Copilot website.
                </p>

              </div>

              {/* DARK MODE SWITCH */}

              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="Toggle dark mode"
                className={`relative w-16 h-8 rounded-full transition-all duration-300 ${
                  darkMode
                    ? "bg-blue-600"
                    : "bg-gray-400"
                }`}
              >

                <span
                  className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-all duration-300 ${
                    darkMode
                      ? "left-9"
                      : "left-1"
                  }`}
                />

              </button>

            </div>

            {/* CURRENT THEME */}

            <div className="mt-8 border-t dark:border-gray-600 pt-6">

              <h2 className="text-2xl font-bold mb-4">
                Current Theme
              </h2>

              <p
                className={
                  darkMode
                    ? "text-blue-400 font-semibold"
                    : "text-gray-600 font-semibold"
                }
              >
                {darkMode
                  ? "🌙 Dark Mode Enabled"
                  : "☀️ Light Mode Enabled"}
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Settings;