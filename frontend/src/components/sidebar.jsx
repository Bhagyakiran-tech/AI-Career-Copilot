import {
  LayoutDashboard,
  FileText,
  Code,
  Mic,
  Map,
  BarChart3,
  Settings,
  User
} from "lucide-react";

function Sidebar() {
  return (
    <div className="w-64 min-h-screen bg-slate-900 text-white p-6">

      <h1 className="text-2xl font-bold mb-10">
        AI Career Copilot
      </h1>

      <ul className="space-y-6">

        <li className="flex items-center gap-3 hover:text-blue-400 cursor-pointer">
          <LayoutDashboard size={20} />
          Dashboard
        </li>

        <li className="flex items-center gap-3 hover:text-blue-400 cursor-pointer">
          <FileText size={20} />
          Resume Analyzer
        </li>

        <li className="flex items-center gap-3 hover:text-blue-400 cursor-pointer">
          <Code size={20} />
          DSA Tracker
        </li>

        <li className="flex items-center gap-3 hover:text-blue-400 cursor-pointer">
          <Mic size={20} />
          AI Interview
        </li>

        <li className="flex items-center gap-3 hover:text-blue-400 cursor-pointer">
          <Map size={20} />
          Roadmap
        </li>

        <li className="flex items-center gap-3 hover:text-blue-400 cursor-pointer">
          <BarChart3 size={20} />
          Analytics
        </li>

        <li className="flex items-center gap-3 hover:text-blue-400 cursor-pointer">
          <Settings size={20} />
          Settings
        </li>

      </ul>

      <div className="mt-20 border-t border-gray-700 pt-5 flex items-center gap-3">
        <User size={20} />
        Bhagya Kiran
      </div>

    </div>
  );
}

export default Sidebar;