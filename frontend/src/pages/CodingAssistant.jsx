import { useState } from "react";
import axios from "axios";
import Sidebar from "../components/sidebar";
import Navbar from "../components/Navbar";

const API = import.meta.env.VITE_API_URL;

function CodingAssistant() {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [numberOfQuestions, setNumberOfQuestions] = useState("5");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHint, setShowHint] = useState({});
  const [showSolution, setShowSolution] = useState({});
  const [solved, setSolved] = useState({});
  const [favorites, setFavorites] = useState({});

  const handleGenerate = async () => {
    if (!resume) {
      alert("Please upload your resume.");
      return;
    }

    const requestedCount = Number(numberOfQuestions);
    if (!Number.isInteger(requestedCount) || requestedCount < 1 || requestedCount > 50) {
      alert("Please enter a whole number between 1 and 50.");
      return;
    }

    const formData = new FormData();
    formData.append("file", resume);
    formData.append("job_description", jobDescription);
    formData.append("difficulty", difficulty);
    formData.append("number_of_questions", String(requestedCount));

    setLoading(true);
    setQuestions([]);
    setShowHint({});
    setShowSolution({});
    setSolved({});
    setFavorites({});

    try {
      const response = await axios.post(
  `${import.meta.env.VITE_API_URL}/coding`,
  formData
);
      const generatedQuestions = response.data.questions || [];

      if (generatedQuestions.length !== requestedCount) {
        alert(`You requested ${requestedCount} questions, but the server returned ${generatedQuestions.length}. Please try again.`);
      }

      setQuestions(generatedQuestions);
    } catch (error) {
      console.error("Coding question generation failed:", error);
      console.log("ERROR RESPONSE:", error.response?.data);
      alert(error.response?.data?.error || "Unable to generate questions. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async (code) => {
    if (!code) {
      alert("No solution available.");
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      alert("Code copied successfully!");
    } catch (error) {
      console.error(error);
      alert("Unable to copy code.");
    }
  };

  const badgeColor = (level) => {
    if (level === "Easy") return "bg-green-500";
    if (level === "Medium") return "bg-yellow-500";
    return "bg-red-500";
  };

  const toggleHint = (index) => setShowHint((previous) => ({ ...previous, [index]: !previous[index] }));
  const toggleSolution = (index) => setShowSolution((previous) => ({ ...previous, [index]: !previous[index] }));
  const toggleSolved = (index) => setSolved((previous) => ({ ...previous, [index]: !previous[index] }));
  const toggleFavorite = (index) => setFavorites((previous) => ({ ...previous, [index]: !previous[index] }));

  const solvedCount = Object.values(solved).filter(Boolean).length;
  const favoriteCount = Object.values(favorites).filter(Boolean).length;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 bg-gray-100 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-white">
        <Navbar />
        <div className="p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-blue-700 dark:text-blue-400">💻 AI Coding Assistant</h1>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Practice personalized coding interview questions based on your resume and target job.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <div className="mb-6">
                <label className="font-semibold text-gray-800 dark:text-gray-100">📄 Upload Resume</label>
                <input
                  type="file"
                  accept=".pdf,.txt"
                  className="block mt-2 text-gray-700 dark:text-gray-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                  onChange={(event) => setResume(event.target.files?.[0] || null)}
                />
                {resume && <p className="mt-2 text-green-600 dark:text-green-400">✅ {resume.name}</p>}
              </div>

              <div className="mb-6">
                <label className="font-semibold text-gray-800 dark:text-gray-100">📝 Job Description</label>
                <textarea
                  rows={6}
                  className="w-full mt-2 border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Paste the job description here..."
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="font-semibold text-gray-800 dark:text-gray-100">🎯 Difficulty</label>
                  <select
                    className="block mt-2 border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    value={difficulty}
                    onChange={(event) => setDifficulty(event.target.value)}
                  >
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-gray-800 dark:text-gray-100">🔢 Number of Questions (1–50)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    step="1"
                    className="block mt-2 border border-gray-300 dark:border-gray-600 rounded-lg p-3 w-full md:w-40 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    value={numberOfQuestions}
                    onChange={(event) => setNumberOfQuestions(event.target.value)}
                  />
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Enter any whole number from 1 to 50.</p>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-semibold transition"
              >
                {loading ? "⏳ Generating Questions..." : "🚀 Generate Questions"}
              </button>
              {loading && <p className="mt-3 text-sm text-blue-600 dark:text-blue-300">Larger question sets may take longer because questions are generated in batches.</p>}
            </div>

            {questions.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
                  <p className="text-gray-500 dark:text-gray-300">Questions Generated</p>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-1">{questions.length}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
                  <p className="text-gray-500 dark:text-gray-300">Solved</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">{solvedCount}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
                  <p className="text-gray-500 dark:text-gray-300">Remaining</p>
                  <p className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-1">{questions.length - solvedCount}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
                  <p className="text-gray-500 dark:text-gray-300">Favorites</p>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-1">{favoriteCount}</p>
                </div>
              </div>
            )}

            {questions.length > 0 && (
              <div className="mt-10">
                <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">🎯 Personalized Coding Questions</h2>
                {questions.map((question, index) => (
                  <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8 hover:shadow-2xl transition-all duration-300">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                      <h3 className="text-2xl font-bold text-blue-700 dark:text-blue-400">{index + 1}. {question.title}</h3>
                      <div className="flex items-center gap-3">
                        <span className={`${badgeColor(question.difficulty)} text-white px-4 py-1 rounded-full`}>{question.difficulty}</span>
                        <button onClick={() => toggleFavorite(index)} className="text-2xl hover:scale-110 transition" title="Favorite">
                          {favorites[index] ? "⭐" : "☆"}
                        </button>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mt-5">
                      <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                        <p className="font-semibold text-gray-800 dark:text-gray-100">🏢 Company</p>
                        <p className="mt-1 text-gray-700 dark:text-gray-200">{question.company || "Not specified"}</p>
                      </div>
                      <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                        <p className="font-semibold text-gray-800 dark:text-gray-100">⭐ Frequency</p>
                        <p className="mt-1 text-gray-700 dark:text-gray-200">{question.frequency || "Not specified"}</p>
                      </div>
                      <div className="bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg">
                        <p className="font-semibold text-gray-800 dark:text-gray-100">⏱ Expected Time</p>
                        <p className="mt-1 text-gray-700 dark:text-gray-200">{question.time || "Not specified"}</p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <h4 className="font-bold text-lg">📚 Topics</h4>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {(Array.isArray(question.topics) ? question.topics : []).map((topic, topicIndex) => (
                          <span key={topicIndex} className="bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-sm">{topic}</span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 bg-gray-50 dark:bg-gray-700 rounded-lg p-5">
                      <h4 className="font-bold text-lg mb-2">📝 Problem Statement</h4>
                      <p className="text-gray-700 dark:text-gray-200 leading-7 whitespace-pre-wrap">{question.problem}</p>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button onClick={() => toggleHint(index)} className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition">
                        {showHint[index] ? "Hide Hint" : "💡 Show Hint"}
                      </button>
                      <button onClick={() => toggleSolution(index)} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition">
                        {showSolution[index] ? "Hide Solution" : "👨‍💻 Show Solution"}
                      </button>
                      <button onClick={() => copyCode(question.solution)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">📋 Copy Code</button>
                      <button
                        onClick={() => toggleSolved(index)}
                        className={`${solved[index] ? "bg-green-700" : "bg-gray-600"} hover:opacity-90 text-white px-4 py-2 rounded-lg transition`}
                      >
                        {solved[index] ? "✅ Solved" : "☑️ Mark as Solved"}
                      </button>
                    </div>

                    {showHint[index] && (
                      <div className="mt-6 bg-yellow-50 dark:bg-yellow-950 border-l-4 border-yellow-500 rounded-lg p-5">
                        <h4 className="font-bold text-yellow-700 dark:text-yellow-400 text-lg">💡 Hint</h4>
                        <p className="mt-2 text-gray-700 dark:text-gray-200 whitespace-pre-wrap">{question.hint || "No hint available."}</p>
                        <h4 className="font-bold text-orange-700 dark:text-orange-400 text-lg mt-5">🚀 Approach</h4>
                        <p className="mt-2 text-gray-700 dark:text-gray-200 whitespace-pre-wrap">{question.approach || "No approach available."}</p>
                      </div>
                    )}

                    {showSolution[index] && (
                      <div className="mt-6">
                        <div className="bg-purple-50 dark:bg-purple-950 rounded-lg p-5 mb-5">
                          <h4 className="font-bold text-purple-700 dark:text-purple-400 text-lg">⚡ Complexity</h4>
                          <p className="mt-2 text-gray-700 dark:text-gray-200">{question.complexity || "Not specified"}</p>
                        </div>
                        <h4 className="font-bold text-green-700 dark:text-green-400 text-lg mb-3">👨‍💻 Java Solution</h4>
                        <pre className="bg-gray-950 text-green-400 p-5 rounded-lg overflow-x-auto whitespace-pre-wrap text-sm leading-6">{question.solution || "No solution available."}</pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!loading && questions.length === 0 && (
              <div className="mt-10 bg-white dark:bg-gray-800 rounded-xl shadow p-10 text-center">
                <div className="text-6xl mb-4">💻</div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Ready to Practice?</h2>
                <p className="mt-2 text-gray-500 dark:text-gray-300">Upload your resume and generate personalized coding questions based on your target role.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CodingAssistant;
