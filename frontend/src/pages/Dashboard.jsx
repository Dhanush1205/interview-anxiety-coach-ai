import { useEffect, useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { api } from "../api/client.js";
import ScoreRing from "../components/ScoreRing.jsx";
import TrendBars from "../components/TrendBars.jsx";

export default function Dashboard({ latestSessionId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      setData(await api.dashboard());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [latestSessionId]);

  const sessions = data?.sessions || [];

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-black">Dashboard</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-300">Track previous sessions, confidence scores, trends, and feedback history.</p>
        </div>
        <button onClick={loadDashboard} className="secondary-button" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" size={18} /> : <RotateCcw size={18} />}
          Refresh
        </button>
      </div>

      {error && <p className="rounded-lg bg-red-100 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass-card p-5">
          <ScoreRing label="Average Confidence" value={data?.average_confidence || 0} />
        </div>
        <div className="glass-card p-5">
          <ScoreRing label="Average Communication" value={data?.average_communication || 0} tone="coral" />
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Completed Sessions</p>
          <p className="mt-3 text-5xl font-black">{sessions.filter((session) => session.completed_at).length}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="glass-card p-6">
          <h2 className="text-xl font-black">Improvement Trend</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Confidence score movement across recent sessions.</p>
          <div className="mt-6">
            <TrendBars values={data?.trend} />
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-xl font-black">Feedback History</h2>
          <div className="mt-4 space-y-3">
            {sessions.length === 0 && (
              <div className="rounded-lg bg-white/70 p-5 text-sm text-slate-600 dark:bg-slate-950/40 dark:text-slate-300">
                No sessions yet. Complete a mock interview to populate your coaching history.
              </div>
            )}
            {sessions.map((session) => (
              <article key={session.session_id} className="rounded-lg border border-slate-200 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h3 className="font-black">{session.role}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{session.feedback_summary}</p>
                  </div>
                  <div className="flex gap-2 text-sm font-black">
                    <span className="rounded-md bg-mint/15 px-2 py-1 text-teal-700 dark:text-teal-200">C {session.confidence_score}</span>
                    <span className="rounded-md bg-coral/15 px-2 py-1 text-red-700 dark:text-red-200">M {session.communication_score}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
