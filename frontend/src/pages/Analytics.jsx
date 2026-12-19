import { useEffect, useState } from "react";
import axios from "axios";

import Sidebar from "../components/sidebar";
import Navbar from "../components/Navbar";
import AnalyticsChart from "../components/AnalyticsChart";
const API = import.meta.env.VITE_API_URL;

function Analytics() {

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {

    try {

      const formData = new FormData();
formData.append("user_id", "default");

const response = await axios.post(
  `${import.meta.env.VITE_API_URL}/analytics`,
  formData
);

      setAnalytics(response.data);

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white flex items-center justify-center">

        <p className="text-2xl font-semibold">
          Loading Analytics...
        </p>

      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white flex items-center justify-center">

        <p className="text-xl text-red-500">
          Failed to load analytics.
        </p>

      </div>
    );
  }

  return (

    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">

      <Sidebar />

      <div className="flex-1 min-h-screen">

        <Navbar />

        <div className="p-8">

          <h1 className="text-4xl font-bold text-blue-700 dark:text-blue-400 mb-8">
            📊 Analytics Dashboard
          </h1>

          {/* Statistics */}

          <div className="grid md:grid-cols-3 gap-6">

            {/* Resume Score */}

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">

              <h2 className="text-xl font-bold">
                Resume Score
              </h2>

              <p className="text-4xl font-bold text-blue-600 dark:text-blue-400 mt-3">
                {analytics.resume_score}%
              </p>

            </div>

            {/* Job Match */}

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">

              <h2 className="text-xl font-bold">
                Job Match
              </h2>

              <p className="text-4xl font-bold text-green-600 dark:text-green-400 mt-3">
                {analytics.job_match}%
              </p>

            </div>

            {/* Roadmap */}

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">

              <h2 className="text-xl font-bold">
                Roadmap Progress
              </h2>

              <p className="text-4xl font-bold text-purple-600 dark:text-purple-400 mt-3">
                {analytics.roadmap_progress}%
              </p>

            </div>

          </div>

          {/* Additional Statistics */}

          <div className="grid md:grid-cols-3 gap-6 mt-6">

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">

              <h2 className="text-xl font-bold">
                Interview Prepared
              </h2>

              <p className="text-4xl font-bold text-orange-600 dark:text-orange-400 mt-3">
                {analytics.interview_prepared}%
              </p>

            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">

              <h2 className="text-xl font-bold">
                Coding Completed
              </h2>

              <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mt-3">
                {analytics.coding_completed}%
              </p>

            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">

              <h2 className="text-xl font-bold">
                Applications
              </h2>

              <p className="text-4xl font-bold text-pink-600 dark:text-pink-400 mt-3">
                {analytics.applications}
              </p>

            </div>

          </div>

          {/* Chart */}

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg mt-8">

            <h2 className="text-2xl font-bold mb-6">
              📈 Progress Overview
            </h2>

            <AnalyticsChart analytics={analytics} />

          </div>

        </div>

      </div>

    </div>

  );
}

export default Analytics;