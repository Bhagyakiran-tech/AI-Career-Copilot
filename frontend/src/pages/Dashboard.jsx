import Sidebar from "../components/sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import ProgressChart from "../components/ProgressChart";
import TodaysGoals from "../components/TodaysGoals";

function Dashboard() {
  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 p-6">

        {/* Navbar */}
        <Navbar />

        {/* Welcome */}
        <div className="mt-8">
          <h1 className="text-3xl font-bold">
            Welcome Back, Bhagya 👋
          </h1>

          <p className="text-gray-500 mt-2">
            Here's your AI Career Dashboard
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">

          <StatCard title="ATS Score" value="82%" />
          <StatCard title="DSA Progress" value="65%" />
          <StatCard title="Interview Score" value="78%" />
          <StatCard title="Projects" value="3" />
          <StatCard title="Company Readiness" value="Amazon" />
          <StatCard title="Today's Task" value="Solve Arrays" />

        </div>
        <ProgressChart />
        <TodaysGoals />

      </div>

    </div>
  );
}

export default Dashboard;