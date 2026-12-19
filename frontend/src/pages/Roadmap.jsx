import { useState } from "react";
import axios from "axios";
import Sidebar from "../components/sidebar";
import Navbar from "../components/Navbar";

const API = import.meta.env.VITE_API_URL;

function Roadmap() {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [careerGoal, setCareerGoal] = useState("");
  const [roadmap, setRoadmap] = useState([]);
  const [duration, setDuration] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRoadmap = async () => {
    if (!resume) {
      alert("Please upload your resume.");
      return;
    }

    if (!careerGoal.trim() && !jobDescription.trim()) {
      alert("Please enter your target career role or job description.");
      return;
    }

    const formData = new FormData();

    // Send fields expected by the backend
    formData.append(
      "career_goal",
      careerGoal.trim() || jobDescription.trim()
    );

    formData.append("current_skills", "Extract relevant skills from the candidate's resume.");
    formData.append("experience", "Fresher");

    setLoading(true);
    setRoadmap([]);

   try {
  const response = await axios.post(
    `${import.meta.env.VITE_API_URL}/roadmap`,
    formData
  );
      setRoadmap(response.data.roadmap || []);
      setDuration(response.data.estimated_duration || "");

      if (!response.data.roadmap?.length) {
        alert("No roadmap was generated. Please try again.");
      }
    } catch (error) {
      console.error("ROADMAP ERROR:", error.response?.data || error);
      alert(
        error.response?.data?.error ||
        "Failed to generate roadmap. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1 bg-gray-100 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-white">
        <Navbar />

        <div className="p-4 md:p-6">
          <div className="max-w-5xl mx-auto">

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 md:p-8">

              <h1 className="text-4xl font-bold text-purple-700 dark:text-purple-400">
                🗺️ AI Career Roadmap
              </h1>

              <p className="text-gray-500 dark:text-gray-300 mt-2">
                Generate a personalized learning roadmap for your career.
              </p>

              {/* Career Goal */}

              <div className="mt-8">
                <label className="font-semibold">
                  🎯 Target Career Role
                </label>

                <input
                  type="text"
                  value={careerGoal}
                  onChange={(e) => setCareerGoal(e.target.value)}
                  placeholder="Example: Java Developer, Data Scientist, AI Engineer"
                  className="w-full border rounded-lg p-3 mt-2 dark:bg-gray-700 dark:border-gray-600"
                />
              </div>

              {/* Resume */}

              <div className="mt-6">
                <label className="font-semibold">
                  📄 Upload Resume
                </label>

                <input
                  type="file"
                  accept=".pdf,.txt"
                  className="block mt-2"
                  onChange={(e) => setResume(e.target.files[0])}
                />

                {resume && (
                  <p className="text-green-600 mt-2">
                    ✅ {resume.name}
                  </p>
                )}
              </div>

              {/* Job Description */}

              <div className="mt-6">
                <label className="font-semibold">
                  📝 Job Description
                </label>

                <textarea
                  rows={7}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste job description here..."
                  className="w-full border rounded-lg p-3 mt-2 dark:bg-gray-700 dark:border-gray-600"
                />
              </div>

              {/* Button */}

              <button
                onClick={handleRoadmap}
                disabled={loading}
                className="mt-6 bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
              >
                {loading ? "⏳ Generating..." : "🗺️ Generate Roadmap"}
              </button>
            </div>

            {/* Result */}

            {roadmap.length > 0 && (
              <div className="mt-10 bg-purple-50 dark:bg-purple-950 rounded-xl p-6 md:p-8 shadow-lg">

                <h2 className="text-3xl font-bold text-purple-700 dark:text-purple-400 mb-3">
                  📚 Your AI Learning Roadmap
                </h2>

                {duration && (
                  <p className="mb-6 text-gray-600 dark:text-gray-300">
                    Estimated Duration: {duration}
                  </p>
                )}

                <div className="space-y-6">

                  {roadmap.map((item, index) => (
                    <div
                      key={index}
                      className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 border-l-4 border-purple-600"
                    >

                      <div className="flex items-center gap-3">
                        <div className="bg-purple-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold">
                          {item.phase || index + 1}
                        </div>

                        <div>
                          <h3 className="text-xl font-bold text-purple-700 dark:text-purple-400">
                            {item.title || item.stage || `Phase ${index + 1}`}
                          </h3>

                          {item.duration && (
                            <p className="text-sm text-gray-500 dark:text-gray-300">
                              Duration: {item.duration}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Skills */}

                      {item.skills?.length > 0 && (
                        <div className="mt-5">
                          <h4 className="font-semibold text-lg">
                            💡 Skills to Learn
                          </h4>

                          <ul className="list-disc ml-7 mt-2 space-y-2">
                            {item.skills.map((skill, i) => (
                              <li key={i}>{skill}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Topics */}

                      {item.topics?.length > 0 && (
                        <div className="mt-5">
                          <h4 className="font-semibold text-lg">
                            📖 Topics to Learn
                          </h4>

                          <ul className="list-disc ml-7 mt-3 space-y-2">
                            {item.topics.map((topic, i) => (
                              <li key={i}>{topic}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Projects */}

                      {item.projects?.length > 0 && (
                        <div className="mt-5">
                          <h4 className="font-semibold text-lg">
                            🚀 Practical Projects
                          </h4>

                          <ul className="list-disc ml-7 mt-2 space-y-2">
                            {item.projects.map((project, i) => (
                              <li key={i}>{project}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Resources */}

                      {item.resources?.length > 0 && (
                        <div className="mt-5">
                          <h4 className="font-semibold text-lg">
                            📚 Learning Resources
                          </h4>

                          <ul className="list-disc ml-7 mt-2 space-y-2">
                            {item.resources.map((resource, i) => (
                              <li key={i}>{resource}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    </div>
                  ))}

                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default Roadmap;