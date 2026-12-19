import { useState } from "react";
import axios from "axios";
import Sidebar from "../components/sidebar";
import Navbar from "../components/Navbar";

const API = import.meta.env.VITE_API_URL;

function SkillGap() {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [skillGap, setSkillGap] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSkillGap = async () => {
    if (!resume) {
      alert("Please upload your resume.");
      return;
    }

    const formData = new FormData();
    formData.append("file", resume);
    formData.append("job_description", jobDescription);

    setLoading(true);

    try {
  const response = await axios.post(
    `${import.meta.env.VITE_API_URL}/skill-gap`,
    formData
  );

      setSkillGap(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to analyze skill gap.");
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

          {/* Heading */}
          <h1 className="text-4xl font-bold text-blue-700 dark:text-blue-400 mb-2">
            🧩 Skill Gap Analysis
          </h1>

          <p className="text-gray-500 dark:text-gray-300 mb-8">
            Identify the skills you have and the skills you need to develop.
          </p>

          {/* Input Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

            {/* Resume */}
            <div>

              <label className="font-semibold text-lg">
                Upload Resume
              </label>

              <input
                type="file"
                accept=".pdf,.txt"
                className="block mt-3 w-full border border-gray-300 dark:border-gray-600 rounded-lg p-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                onChange={(e) => setResume(e.target.files[0])}
              />

              {resume && (
                <p className="mt-3 text-green-600 dark:text-green-400">
                  ✅ Selected: {resume.name}
                </p>
              )}

            </div>

            {/* Job Description */}
            <div className="mt-6">

              <label className="font-semibold text-lg">
                Job Description
              </label>

              <textarea
                rows={7}
                placeholder="Paste the job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full mt-3 border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-300"
              />

            </div>

            {/* Button */}
            <button
              onClick={handleSkillGap}
              disabled={loading}
              className="mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg transition"
            >
              {loading
                ? "Analyzing..."
                : "🧩 Analyze Skill Gap"}
            </button>

          </div>

          {/* Results */}
          {skillGap && (
            <div className="mt-10">

              <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">
                📊 Skill Gap Results
              </h2>

              {/* Matching Skills */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">

                <h3 className="text-2xl font-bold text-green-700 dark:text-green-400">
                  ✅ Matching Skills
                </h3>

                <div className="flex flex-wrap gap-3 mt-5">

                  {(
                    skillGap.matching_skills ||
                    skillGap.matched_skills ||
                    []
                  ).map((skill, index) => (
                    <span
                      key={index}
                      className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 px-4 py-2 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}

                </div>

              </div>

              {/* Missing Skills */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">

                <h3 className="text-2xl font-bold text-red-600 dark:text-red-400">
                  ❌ Missing Skills
                </h3>

                <div className="flex flex-wrap gap-3 mt-5">

                  {(
                    skillGap.missing_skills ||
                    skillGap.skill_gaps ||
                    []
                  ).map((skill, index) => (
                    <span
                      key={index}
                      className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 px-4 py-2 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}

                </div>

              </div>

              {/* Recommended Skills */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

                <h3 className="text-2xl font-bold text-purple-700 dark:text-purple-400">
                  🚀 Recommended Skills
                </h3>

                <div className="flex flex-wrap gap-3 mt-5">

                  {(
                    skillGap.recommended_skills ||
                    skillGap.recommendations ||
                    []
                  ).map((skill, index) => (
                    <span
                      key={index}
                      className="bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 px-4 py-2 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}

                </div>

              </div>

            </div>
          )}

          {/* Initial Message */}
          {!loading && !skillGap && (
            <div className="mt-10 bg-white dark:bg-gray-800 rounded-xl shadow p-8 text-center">

              <p className="text-gray-500 dark:text-gray-300 text-lg">
                📄 Upload your resume and provide a job description
                to identify your skill gaps.
              </p>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default SkillGap;