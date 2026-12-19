import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/login";
import Dashboard from "./pages/Dashboard";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import Interview from "./pages/Interview";
import CodingAssistant from "./pages/CodingAssistant";
import Roadmap from "./pages/Roadmap";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import JobRecommendation from "./pages/JobRecommendation";
import SkillGap from "./pages/SkillGap";



function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Login />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/resume" element={<ResumeAnalyzer />} />

        <Route path="/interview" element={<Interview />} />

        <Route path="/coding" element={<CodingAssistant />} />

        <Route path="/roadmap" element={<Roadmap />} />

        <Route path="/analytics" element={<Analytics />} />

        <Route path="/settings" element={<Settings />} />

        <Route path="/jobs" element={<JobRecommendation />} />

        <Route path="/skill-gap" element={<SkillGap />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;