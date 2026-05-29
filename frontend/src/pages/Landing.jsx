import { ArrowRight, Bot, Gauge, MousePointerClick, ShieldCheck, Sparkles } from "lucide-react";

const features = [
  { icon: MousePointerClick, title: "Low-typing practice", text: "Build answers with chips, tone buttons, quick drafts, and optional voice input." },
  { icon: Bot, title: "Gemma 4 interviewer", text: "Dynamic role-based questions with contextual follow-ups." },
  { icon: Gauge, title: "Confidence analytics", text: "Scores hesitation, clarity, answer length, and communication strength." },
  { icon: ShieldCheck, title: "Anxiety support", text: "A dedicated calm mode for fast grounding and pre-interview focus." },
];

export default function Landing({ onStart }) {
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="animate-fadeUp">
        <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-white/70 px-3 py-2 text-sm font-semibold text-teal-800 dark:border-teal-800 dark:bg-slate-900/70 dark:text-teal-200">
          <Sparkles size={16} />
          AI mock interviews for students
        </div>
        <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-normal text-slate-950 dark:text-white sm:text-6xl">
          Interview Anxiety Coach AI
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
          Practice realistic interviews with guided clicks, quick answer drafts, voice input, confidence scores, and Gemma 4 coaching.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button onClick={onStart} className="action-button">
            Start Mock Interview
            <ArrowRight size={18} />
          </button>
          <a href="#features" className="secondary-button">
            View Features
          </a>
        </div>
      </div>

      <div className="glass-card relative animate-float p-5">
        <div className="rounded-lg bg-slate-950 p-5 text-white">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-sm font-semibold text-teal-200">Interactive coaching preview</span>
            <span className="rounded-md bg-mint px-2 py-1 text-xs font-bold text-slate-950">Low typing</span>
          </div>
          <div className="space-y-4">
            <div className="max-w-[86%] rounded-lg bg-white/10 p-4">
              Tell me about a project where you solved a difficult problem.
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-950 sm:grid-cols-4">
              {["Project", "Result", "Teamwork", "Calm tone"].map((item) => (
                <span key={item} className="rounded-md bg-white px-2 py-2 text-center">
                  {item}
                </span>
              ))}
            </div>
            <div className="ml-auto max-w-[88%] rounded-lg bg-mint p-4 text-slate-950">
              I built a dashboard, explained the problem clearly, and measured the result after launch.
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg bg-white/10 p-4">
                <p className="text-3xl font-black text-mint">86</p>
                <p className="text-xs text-slate-300">Confidence</p>
              </div>
              <div className="rounded-lg bg-white/10 p-4">
                <p className="text-3xl font-black text-coral">91</p>
                <p className="text-xs text-slate-300">Communication</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="features" className="grid gap-4 lg:col-span-2 md:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <article key={feature.title} className="glass-card p-6">
              <span className="mb-5 grid h-11 w-11 place-items-center rounded-lg bg-mint/15 text-mint">
                <Icon size={22} />
              </span>
              <h2 className="text-lg font-black">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{feature.text}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
