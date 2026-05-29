import { useState } from "react";
import { Brain, ChartNoAxesCombined, HeartPulse, MessageSquareText, Sparkles } from "lucide-react";
import Layout from "./components/Layout.jsx";
import Landing from "./pages/Landing.jsx";
import MockInterview from "./pages/MockInterview.jsx";
import CalmMode from "./pages/CalmMode.jsx";
import Dashboard from "./pages/Dashboard.jsx";

const navItems = [
  { id: "home", label: "Home", icon: Sparkles },
  { id: "interview", label: "Mock Interview", icon: MessageSquareText },
  { id: "calm", label: "Calm Mode", icon: HeartPulse },
  { id: "dashboard", label: "Dashboard", icon: ChartNoAxesCombined },
];

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [latestSessionId, setLatestSessionId] = useState(null);

  const pages = {
    home: <Landing onStart={() => setActivePage("interview")} />,
    interview: <MockInterview onSessionComplete={setLatestSessionId} />,
    calm: <CalmMode />,
    dashboard: <Dashboard latestSessionId={latestSessionId} />,
  };

  return (
    <Layout navItems={navItems} activePage={activePage} onNavigate={setActivePage}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 text-sm font-semibold text-teal-700 dark:text-teal-300">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-mint/15 text-mint">
            <Brain size={20} />
          </span>
          Powered by Gemma 4
        </div>
        {pages[activePage]}
      </div>
    </Layout>
  );
}
