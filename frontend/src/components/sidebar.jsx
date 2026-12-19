import { NavLink } from "react-router-dom";

function Sidebar() {
  const menuItems = [
    { name: "🏠 Dashboard", path: "/dashboard" },
    { name: "📄 Resume Analyzer", path: "/resume" },
    { name: "🎤 AI Interview", path: "/interview" },
    { name: "💻 Coding Assistant", path: "/coding" },
    { name: "🗺️ Career Roadmap", path: "/roadmap" },
    { name: "📊 Analytics", path: "/analytics" },
    { name: "💼 Job Recommendation", path: "/jobs" },
    { name: "🧩 Skill Gap", path: "/skill-gap" },
    { name: "⚙️ Settings", path: "/settings" },
  ];

  return (
    <div className="w-64 min-h-screen bg-blue-700 dark:bg-gray-950 text-white p-5">

      <h1 className="text-2xl font-bold mb-10 text-center">
        AI Career Copilot
      </h1>

      <ul className="space-y-3">

        {menuItems.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-white text-blue-700 font-semibold shadow-md"
                    : "hover:bg-blue-600 dark:hover:bg-gray-800"
                }`
              }
            >
              {item.name}
            </NavLink>
          </li>
        ))}

      </ul>

    </div>
  );
}

export default Sidebar;