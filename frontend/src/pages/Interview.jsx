
import { useState } from "react";
import axios from "axios";
import MainLayout from "../layouts/MainLayout";

const API = import.meta.env.VITE_API_URL;

function Interview() {
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("Fresher");
  const [skills, setSkills] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleInterview = async () => {
    if (!role.trim()) {
      alert("Please enter your target job role.");
      return;
    }

    const formData = new FormData();
    formData.append("role", role);
    formData.append("experience", experience);
    formData.append("skills", skills);

    setLoading(true);
    setQuestions([]);

    try {
  const response = await axios.post(
    `${import.meta.env.VITE_API_URL}/interview`,
    formData
  );

      setQuestions(response.data.questions || []);

    } catch (error) {
      console.error("Interview Error:", error.response?.data || error);
      alert(
        error.response?.data?.detail ||
        error.response?.data?.error ||
        "Failed to generate interview questions."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white p-6">

        <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400">
          🎤 AI Interview Preparation
        </h1>

        <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

          <div>
            <label className="font-semibold">
              Target Job Role
            </label>

            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Example: Java Developer"
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 mt-2 bg-white dark:bg-gray-700"
            />
          </div>

          <div className="mt-6">
            <label className="font-semibold">
              Experience
            </label>

            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 mt-2 bg-white dark:bg-gray-700"
            >
              <option value="Fresher">Fresher</option>
              <option value="0-1 years">0-1 Years</option>
              <option value="1-3 years">1-3 Years</option>
              <option value="3-5 years">3-5 Years</option>
              <option value="5+ years">5+ Years</option>
            </select>
          </div>

          <div className="mt-6">
            <label className="font-semibold">
              Your Skills
            </label>

            <textarea
              rows={5}
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Example: Java, Python, SQL, React, HTML, CSS"
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 mt-2 bg-white dark:bg-gray-700"
            />
          </div>

          <button
            onClick={handleInterview}
            disabled={loading}
            className="mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg transition"
          >
            {loading ? "Generating..." : "Generate Interview Questions"}
          </button>

        </div>

        {questions.length > 0 && (
          <div className="mt-10">

            <h2 className="text-2xl font-bold text-blue-700 dark:text-blue-400 mb-5">
              Your Interview Questions
            </h2>

            {questions.map((q, i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-800 shadow rounded-xl p-6 mb-5"
              >
                <div className="flex gap-3 mb-3 flex-wrap">
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                    {q.category || "Interview"}
                  </span>

                  <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
                    {q.difficulty || "Medium"}
                  </span>
                </div>

                <h3 className="text-lg font-bold">
                  {i + 1}. {q.question}
                </h3>

                {q.answer && (
                  <p className="mt-4">
                    <strong>Answer:</strong> {q.answer}
                  </p>
                )}

                {q.tips && (
                  <p className="mt-3 text-green-600 dark:text-green-400">
                    <strong>Interview Tip:</strong> {q.tips}
                  </p>
                )}
              </div>
            ))}

          </div>
        )}

      </div>
    </MainLayout>
  );
}

export default Interview;
