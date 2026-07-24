import {
  Bell,
  Search,
  Moon,
  UserCircle
} from "lucide-react";

function Navbar() {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 flex justify-between items-center">

      <h2 className="text-2xl font-bold text-slate-800">
        Dashboard
      </h2>

      <div className="flex items-center gap-4">

        <div className="flex items-center border rounded-lg px-3 py-2">

          <Search size={18} className="text-gray-500" />

          <input
            type="text"
            placeholder="Search..."
            className="ml-2 outline-none"
          />

        </div>

        <Bell className="cursor-pointer" />

        <Moon className="cursor-pointer" />

        <UserCircle size={34} />

      </div>

    </div>
  );
}

export default Navbar;