import { useState } from "react";
import { Brain, HeartPulse, Loader2, ShieldCheck, Sparkle, TimerReset } from "lucide-react";
import clsx from "clsx";
import { api } from "../api/client.js";

const roles = ["Software Engineer", "Data Analyst", "AI/ML Intern", "General HR Interview"];

const concernPresets = [
  "I might freeze",
  "My English may sound weak",
  "I forget project details",
  "I fear rejection",
  "I speak too fast",
  "I do not know enough",
];

const intensityPresets = [
  { label: "Mild", value: 3 },
  { label: "Nervous", value: 6 },
  { label: "Panic", value: 9 },
];

export default function CalmMode() {
  const [anxietyLevel, setAnxietyLevel] = useState(6);
  const [concern, setConcern] = useState("I might freeze");
  const [role, setRole] = useState(roles[0]);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generatePlan(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api.calm({ anxiety_level: Number(anxietyLevel), concern, role });
      setResponse(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <form onSubmit={generatePlan} className="glass-card p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-coral/15 px-3 py-2 text-sm font-black text-red-700 dark:text-red-200">
              <HeartPulse size={18} />
              Calm Me Down Mode
            </div>
            <h1 className="text-3xl font-black">Reset before the interview</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Pick what you feel. Gemma 4 gives motivation and a two-minute plan.</p>
          </div>
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-mint/15 text-mint">
            <TimerReset size={24} />
          </span>
        </div>

        <div className="space-y-6">
          <div>
            <p className="mb-3 text-sm font-bold">How intense is it?</p>
            <div className="grid grid-cols-3 gap-2">
              {intensityPresets.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setAnxietyLevel(item.value)}
                  className={clsx(
                    "rounded-lg border px-3 py-3 text-sm font-black transition hover:-translate-y-0.5",
                    anxietyLevel === item.value
                      ? "border-coral bg-coral/15 text-red-700 dark:text-red-200"
                      : "border-slate-200 bg-white/75 text-slate-600 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-300",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <input type="range" min="1" max="10" value={anxietyLevel} onChange={(event) => setAnxietyLevel(event.target.value)} className="mt-4 w-full accent-rose-500" />
            <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">Current level: {anxietyLevel}/10</p>
          </div>

          <div>
            <p className="mb-3 text-sm font-bold">What is the worry?</p>
            <div className="flex flex-wrap gap-2">
              {concernPresets.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setConcern(item)}
                  className={clsx(
                    "rounded-lg border px-3 py-2 text-sm font-bold transition hover:-translate-y-0.5",
                    concern === item
                      ? "border-mint bg-mint/15 text-teal-800 dark:text-teal-200"
                      : "border-slate-200 bg-white/75 text-slate-600 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-300",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
            <input value={concern} onChange={(event) => setConcern(event.target.value)} className="input-field mt-3" placeholder="Or type your own short worry" />
          </div>

          <label className="block text-sm font-bold">
            Interview role
            <select value={role} onChange={(event) => setRole(event.target.value)} className="input-field mt-2">
              {roles.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <button className="action-button w-full" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkle size={18} />}
            Generate Calm Plan
          </button>
        </div>
        {error && <p className="mt-4 rounded-lg bg-red-100 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}
      </form>

      <div className="glass-card overflow-hidden">
        {response ? (
          <div className="space-y-5 p-6">
            <div className="rounded-lg bg-slate-950 p-5 text-white dark:bg-white dark:text-slate-950">
              <div className="mb-3 flex items-center gap-2 text-sm font-black text-mint dark:text-teal-700">
                <ShieldCheck size={18} />
                Coach note
              </div>
              <p className="text-xl font-black leading-8">{response.motivation}</p>
            </div>
            <CalmList icon={Brain} title="Grounding Steps" items={response.grounding_steps} />
            <CalmList icon={Sparkle} title="Confidence Advice" items={response.confidence_advice} />
            <CalmList icon={TimerReset} title="2-Minute Preparation Plan" items={response.two_minute_plan} />
          </div>
        ) : (
          <div className="grid min-h-[560px] place-items-center p-6 text-center">
            <div className="max-w-md">
              <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-lg bg-mint/15 text-mint">
                <HeartPulse size={30} />
              </span>
              <p className="text-3xl font-black">No long typing needed.</p>
              <p className="mt-2 text-slate-600 dark:text-slate-300">Tap a worry, choose intensity, and get a calm plan in seconds.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function CalmList({ icon: Icon, title, items }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-950/40">
      <div className="flex items-center gap-2 font-black">
        <Icon size={18} className="text-coral" />
        {title}
      </div>
      <ul className="mt-3 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
        {items.map((item) => (
          <li key={item}>- {item}</li>
        ))}
      </ul>
    </div>
  );
}
