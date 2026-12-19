function Navbar() {
  return (
    <div className="h-16 bg-white dark:bg-gray-800 border-b dark:border-gray-700 flex items-center justify-between px-8">

      <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
        AI Career Copilot
      </h2>

      <div className="flex items-center gap-3">

        <span className="text-gray-600 dark:text-gray-300">
          Welcome 👋
        </span>

        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
          BK
        </div>

      </div>

    </div>
  );
}

export default Navbar;