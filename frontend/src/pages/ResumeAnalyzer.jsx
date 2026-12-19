import { useState } from "react";
import axios from "axios";
import { jsPDF } from "jspdf";

const API = import.meta.env.VITE_API_URL;

function ResumeAnalyzer() {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [targetRole, setTargetRole] = useState("Software Developer");
  const [company, setCompany] = useState("");
  const [experience, setExperience] = useState("Fresher");

  const [result, setResult] = useState(null);
  const [rewrittenResume, setRewrittenResume] = useState("");
  const [interviewResult, setInterviewResult] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [roadmap, setRoadmap] = useState(null);

  const [loading, setLoading] = useState(false);
  const [rewriting, setRewriting] = useState(false);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [coverLoading, setCoverLoading] = useState(false);
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [error, setError] = useState("");

  const getErrorMessage = (err) => {
    const detail = err.response?.data?.detail || err.response?.data?.error;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((x) => x.msg).join(", ");
    return err.message || "Something went wrong. Please try again.";
  };

  const getSkills = () => {
    if (Array.isArray(result?.skills)) return result.skills.join(", ");
    return "";
  };

  const checkResume = () => {
    if (!resume) {
      setError("Please upload your resume first.");
      return false;
    }
    setError("");
    return true;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (file && !/\.(pdf|txt)$/i.test(file.name)) {
      setResume(null);
      setError("Please upload a PDF or TXT resume.");
      e.target.value = "";
      return;
    }
    setResume(file);
    setResult(null);
    setRewrittenResume("");
    setInterviewResult(null);
    setCoverLetter("");
    setRoadmap(null);
    setError("");
  };

  // Backend /analyze currently accepts only the resume file.
  const handleAnalyze = async () => {
    if (!checkResume()) return;
    const formData = new FormData();
    formData.append("file", resume);
    setLoading(true);
    setResult(null);
    try {
      const response = await axios.post(`${API}/analyze`, formData);
      setResult(response.data);
    } catch (err) {
      setError(`Resume analysis failed: ${getErrorMessage(err)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRewrite = async () => {
    if (!checkResume()) return;
    const formData = new FormData();
    formData.append("file", resume);
    setRewriting(true);
    setRewrittenResume("");
    try {
      const response = await axios.post(`${API}/rewrite`, formData);
      setRewrittenResume(response.data?.rewritten_resume || "");
      if (!response.data?.rewritten_resume) {
        setError("The backend did not return rewritten_resume.");
      }
    } catch (err) {
      setError(`Resume rewriting failed: ${getErrorMessage(err)}`);
      } finally {
      setRewriting(false);
    }
  };

  const handleInterview = async () => {
    const formData = new FormData();
    formData.append("role", targetRole.trim() || "Software Developer");
    formData.append("experience", experience || "Fresher");
    formData.append("skills", getSkills());
    setInterviewLoading(true);
    setInterviewResult(null);
    setError("");
    try {
      const response = await axios.post(`${API}/interview`, formData);
      setInterviewResult(response.data);
    } catch (err) {
      setError(`Interview generation failed: ${getErrorMessage(err)}`);
    } finally {
      setInterviewLoading(false);
    }
  };

  const handleCoverLetter = async () => {
    const formData = new FormData();
    formData.append("name", candidateName.trim() || "Candidate");
    formData.append("role", targetRole.trim() || "Software Developer");
    formData.append("company", company.trim() || "Hiring Company");
    formData.append("skills", getSkills());
    formData.append("experience", experience || "Fresher");
    setCoverLoading(true);
    setCoverLetter("");
    setError("");
    try {
      const response = await axios.post(`${API}/cover-letter`, formData);
      setCoverLetter(response.data?.cover_letter || "");
      if (!response.data?.cover_letter) {
        setError("The backend did not return cover_letter.");
      }
    } catch (err) {
      setError(`Cover letter generation failed: ${getErrorMessage(err)}`);
    } finally {
      setCoverLoading(false);
    }
  };

  const handleRoadmap = async () => {
    const formData = new FormData();
    formData.append("career_goal", targetRole.trim() || "Software Developer");
    formData.append("current_skills", getSkills());
    formData.append("experience", experience || "Fresher");
    setRoadmapLoading(true);
    setRoadmap(null);
    setError("");
    try {
      const response = await axios.post(`${API}/roadmap`, formData);
      setRoadmap(response.data);
    } catch (err) {
      setError(`Roadmap generation failed: ${getErrorMessage(err)}`);
    } finally {
      setRoadmapLoading(false);
    }
  };
const downloadPDF = () => {
    if (!rewrittenResume) {
      setError("Generate the rewritten resume before downloading.");
      return;
    }
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    const lineHeight = 6;
    let y = 20;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("ATS Optimized Resume", pageWidth / 2, y, { align: "center" });
    y += 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    const lines = doc.splitTextToSize(rewrittenResume, pageWidth - margin * 2);
    lines.forEach((line) => {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    });
    doc.save("ATS_Optimized_Resume.pdf");
  };

  const score = Number(result?.resume_score ?? 0);
  const scoreColor = score >= 80 ? "bg-green-600" : score >= 60 ? "bg-yellow-500" : "bg-red-500";

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-white">
      <main className="mx-auto max-w-6xl p-4 md:p-8">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400 md:text-4xl">📄 AI Resume Analyzer</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">Analyze your resume and generate personalized career preparation material.</p>
        </header>

        <section className="rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800 md:p-8">
          <label className="font-semibold">Upload Resume (PDF or TXT)</label>
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={handleFileChange}
            className="mt-2 block w-full text-gray-700 dark:text-gray-200 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white"
          />
          {resume && <p className="mt-2 text-sm text-green-600 dark:text-green-400">Selected: {resume.name}</p>}

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <label className="font-semibold">Candidate Name</label>
              <input value={candidateName} onChange={(e) => setCandidateName(e.target.value)} placeholder="Enter your name" className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            </div>
            <div>
              <label className="font-semibold">Target Job Role</label>
              <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="e.g. Java Developer" className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            </div>
            <div>
              <label className="font-semibold">Company</label>
              <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Enter company name" className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
 </div>
            <div>
              <label className="font-semibold">Experience</label>
              <select value={experience} onChange={(e) => setExperience(e.target.value)} className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                <option>Fresher</option>
                <option>Less than 1 year</option>
                <option>1-3 years</option>
                <option>3-5 years</option>
                <option>5+ years</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <label className="font-semibold">Job Description (optional)</label>
            <textarea rows={5} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the target job description here..." className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Note: The current /analyze backend endpoint does not accept this field yet. It is retained here for the future job-match feature.</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={handleAnalyze} disabled={loading} className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700 disabled:opacity-50">{loading ? "Analyzing..." : "🔍 Analyze Resume"}</button>
            <button onClick={handleRewrite} disabled={rewriting} className="rounded-lg bg-green-600 px-5 py-3 text-white hover:bg-green-700 disabled:opacity-50">{rewriting ? "Rewriting..." : "✨ Rewrite Resume"}</button>
            <button onClick={handleInterview} disabled={interviewLoading} className="rounded-lg bg-purple-600 px-5 py-3 text-white hover:bg-purple-700 disabled:opacity-50">{interviewLoading ? "Generating..." : "🎯 Interview Questions"}</button>
            <button onClick={handleRoadmap} disabled={roadmapLoading} className="rounded-lg bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-700 disabled:opacity-50">{roadmapLoading ? "Generating..." : "🗺️ Learning Roadmap"}</button>
            <button onClick={handleCoverLetter} disabled={coverLoading} className="rounded-lg bg-orange-600 px-5 py-3 text-white hover:bg-orange-700 disabled:opacity-50">{coverLoading ? "Generating..." : "📄 Cover Letter"}</button>
          </div>
          {error && <p role="alert" className="mt-5 rounded-lg bg-red-100 p-3 text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
        </section>

        {result && !result.error && (
          <section className="mt-8 rounded-xl bg-gray-200 p-6 dark:bg-gray-800">
            <h2 className="text-2xl font-bold text-blue-700 dark:text-blue-400">📊 Resume Analysis</h2>
            <p className="mt-4 font-semibold">ATS Resume Score: {score}%</p>
            <div className="mt-2 h-6 w-full rounded-full bg-gray-300 dark:bg-gray-600">
              <div className={`${scoreColor} h-6 rounded-full text-center text-sm text-white`} style={{ width: `${Math.max(0, Math.min(100, score))}%` }}>{score}%</div>
            </div>
            {result.summary && <div className="mt-6"><h3 className="text-lg font-bold">Professional Summary</h3><p className="mt-2">{result.summary}</p></div>}
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div><h3 className="font-bold text-green-700 dark:text-green-400">✅ Strengths</h3><ul className="mt-2 list-disc space-y-1 pl-6">{(result.strengths || []).map((item, i) => <li key={i}>{item}</li>)}</ul></div>
              <div><h3 className="font-bold text-red-700 dark:text-red-400">⚠️ Weaknesses</h3><ul className="mt-2 list-disc space-y-1 pl-6">{(result.weaknesses || []).map((item, i) => <li key={i}>{item}</li>)}</ul></div>
              <div><h3 className="font-bold">🧠 Skills Found</h3><ul className="mt-2 list-disc space-y-1 pl-6">{(result.skills || []).map((item, i) => <li key={i}>{item}</li>)}</ul></div>
              <div><h3 className="font-bold text-red-700 dark:text-red-400">❌ Missing Skills</h3><ul className="mt-2 list-disc space-y-1 pl-6">{(result.missing_skills || []).map((item, i) => <li key={i}>{item}</li>)}</ul></div>
              <div><h3 className="font-bold text-yellow-700 dark:text-yellow-400">💡 ATS Feedback</h3><ul className="mt-2 list-disc space-y-1 pl-6">{(result.ats_feedback || []).map((item, i) => <li key={i}>{item}</li>)}</ul></div>
              <div><h3 className="font-bold text-blue-700 dark:text-blue-400">🚀 Recommendations</h3><ul className="mt-2 list-disc space-y-1 pl-6">{(result.recommendations || []).map((item, i) => <li key={i}>{item}</li>)}</ul></div>
            </div>
          </section>
        )}
        {result?.error && <p className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">{result.error}</p>}

        {rewrittenResume && (
          <section className="mt-8 rounded-xl bg-green-50 p-6 shadow dark:bg-green-950">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold text-green-700 dark:text-green-400">✨ ATS Optimized Resume</h2><button onClick={downloadPDF} className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700">Download PDF</button></div>
            <pre className="mt-5 whitespace-pre-wrap rounded-lg bg-white p-5 font-sans leading-7 text-gray-900 dark:bg-gray-800 dark:text-white">{rewrittenResume}</pre>
          </section>
        )}

        {interviewResult && (
          <section className="mt-8 rounded-xl bg-purple-50 p-6 shadow dark:bg-purple-950">
            <h2 className="text-2xl font-bold text-purple-700 dark:text-purple-400">🎯 AI Interview Preparation - {interviewResult.role || targetRole}</h2>
            {(interviewResult.questions || []).map((q, i) => (
              <article key={i} className="mt-4 rounded-lg bg-white p-4 text-gray-900 dark:bg-gray-800 dark:text-white">
                <p className="text-sm font-semibold text-purple-700 dark:text-purple-300">{q.category || "Interview"} · {q.difficulty || "Medium"}</p>
                <h3 className="mt-2 font-bold">{i + 1}. {q.question}</h3>
                {q.answer && <p className="mt-2"><strong>Answer:</strong> {q.answer}</p>}
                 {q.tips && <p className="mt-2"><strong>Tip:</strong> {q.tips}</p>}
              </article>
            ))}
            {!(interviewResult.questions || []).length && <p className="mt-3">No questions were returned by the backend.</p>}
          </section>
        )}

        {roadmap && (
          <section className="mt-8 rounded-xl bg-indigo-50 p-6 shadow dark:bg-indigo-950">
            <h2 className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">🗺️ AI Learning Roadmap</h2>
            {roadmap.career_goal && <p className="mt-2">Career Goal: <strong>{roadmap.career_goal}</strong></p>}
            {roadmap.estimated_duration && <p className="mt-1">Estimated Duration: <strong>{roadmap.estimated_duration}</strong></p>}
            {(roadmap.roadmap || []).map((phase, i) => (
              <article key={i} className="mt-5 rounded-lg bg-white p-5 text-gray-900 shadow dark:bg-gray-800 dark:text-white">
                <h3 className="text-lg font-bold text-indigo-700 dark:text-indigo-300">Phase {phase.phase || i + 1}: {phase.title || phase.stage || "Learning Phase"}</h3>
                {phase.duration && <p className="mt-1"><strong>Duration:</strong> {phase.duration}</p>}
                {phase.skills?.length > 0 && <p className="mt-2"><strong>Skills:</strong> {phase.skills.join(", ")}</p>}
                {phase.topics?.length > 0 && <div className="mt-2"><strong>Topics</strong><ul className="list-disc pl-6">{phase.topics.map((x, j) => <li key={j}>{x}</li>)}</ul></div>}
                {phase.projects?.length > 0 && <div className="mt-2"><strong>Projects</strong><ul className="list-disc pl-6">{phase.projects.map((x, j) => <li key={j}>{x}</li>)}</ul></div>}
                {phase.resources?.length > 0 && <div className="mt-2"><strong>Resources</strong><ul className="list-disc pl-6">{phase.resources.map((x, j) => <li key={j}>{x}</li>)}</ul></div>}
              </article>
            ))}
            {!(roadmap.roadmap || []).length && <p className="mt-3">No roadmap phases were returned by the backend.</p>}
          </section>
        )}

        {coverLetter && (
          <section className="mt-8 rounded-xl bg-orange-50 p-6 shadow dark:bg-orange-950">
            <h2 className="text-2xl font-bold text-orange-700 dark:text-orange-400">📄 AI Cover Letter</h2>
            <pre className="mt-4 whitespace-pre-wrap font-sans leading-7">{coverLetter}</pre>
          </section>
        )}
      </main>
    </div>
  );
}
export default ResumeAnalyzer;
