import Sidebar from "../components/sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import ProgressChart from "../components/ProgressChart";
import TodaysGoals from "../components/TodaysGoals";

function Dashboard() {
  return (
    <div className="flex">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 bg-gray-100 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-white">

        <Navbar />

        <div className="p-6">

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            <StatCard title="Resume Score" value="92%" />

            <StatCard title="Interview Score" value="85%" />

            <StatCard title="Coding Progress" value="78%" />

            <StatCard title="Learning Streak" value="15 Days" />

            <StatCard title="Applications" value="18" />

            <StatCard title="Completed Tasks" value="42" />

          </div>

          {/* Chart */}
          <div className="mt-8">
            <ProgressChart />
          </div>

          {/* Goals */}
          <div className="mt-8">
            <TodaysGoals />
          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;