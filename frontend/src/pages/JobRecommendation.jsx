import { useState } from "react";
import axios from "axios";
import Sidebar from "../components/sidebar";
import Navbar from "../components/Navbar";

const API = import.meta.env.VITE_API_URL;

function JobRecommendation() {
  const [resume, setResume] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleRecommend = async () => {
    if (!resume) {
      alert("Please upload your resume.");
      return;
    }

    const formData = new FormData();
    formData.append("file", resume);

    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/jobs`,
        formData
      );

      setJobs(response.data.jobs || []);
    } catch (err) {
      console.log(err);
      alert("Failed to generate job recommendations.");
    }

    setLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 min-h-screen">

        <Navbar />

        <div className="p-8">

          {/* Page Heading */}
          <h1 className="text-4xl font-bold text-blue-700 dark:text-blue-400 mb-8">
            💼 AI Job Recommendation
          </h1>

          {/* Upload Resume Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

            <label className="font-semibold text-lg">
              Upload Resume
            </label>

            <input
              type="file"
              accept=".pdf,.txt"
              className="block mt-3 w-full border border-gray-300 dark:border-gray-600 rounded-lg p-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              onChange={(e) => setResume(e.target.files[0])}
            />

            {/* Selected File */}
            {resume && (
              <p className="mt-3 text-green-600 dark:text-green-400">
                ✅ Selected: {resume.name}
              </p>
            )}

            {/* Button */}
            <button
              onClick={handleRecommend}
              disabled={loading}
              className="mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg transition"
            >
              {loading ? "Analyzing..." : "💼 Recommend Jobs"}
            </button>

          </div>

          {/* Recommended Jobs */}
          {jobs.length > 0 && (
            <div className="mt-10">

              <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">
                Recommended Jobs
              </h2>

              {jobs.map((job, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 hover:shadow-xl transition"
                >

                  {/* Job Title + Match */}
                  <div className="flex justify-between items-center gap-4">

                    <h3 className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                      {job.title}
                    </h3>

                    <span className="bg-green-600 text-white px-4 py-1 rounded-full whitespace-nowrap">
                      {job.match}
                    </span>

                  </div>

                  {/* Salary */}
                  <p className="mt-4">
                    <strong>Salary:</strong> {job.salary}
                  </p>

                  {/* Reason */}
                  <p className="mt-4 font-semibold">
                    Why Recommended:
                  </p>

                  <p className="text-gray-700 dark:text-gray-300 mt-1">
                    {job.reason}
                  </p>

                  {/* Skills */}
                  <div className="mt-5">

                    <h4 className="font-bold text-lg">
                      Required Skills
                    </h4>

                    <div className="flex flex-wrap gap-2 mt-3">

                      {job.skills?.map((skill, i) => (
                        <span
                          key={i}
                          className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 px-3 py-1 rounded-full"
                        >
                          {skill}
                        </span>
                      ))}

                    </div>

                  </div>

                </div>
              ))}

            </div>
          )}

          {/* No Results */}
          {!loading && jobs.length === 0 && (
            <div className="mt-10 bg-white dark:bg-gray-800 rounded-xl shadow p-8 text-center">

              <p className="text-gray-500 dark:text-gray-300 text-lg">
                📄 Upload your resume to get personalized job recommendations.
              </p>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default JobRecommendation;