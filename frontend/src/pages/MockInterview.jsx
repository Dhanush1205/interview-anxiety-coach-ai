import { useMemo, useState } from "react";
import {
  BarChart3,
  BrainCircuit,
  BriefcaseBusiness,
  CheckCircle2,
  Code2,
  HelpCircle,
  Loader2,
  Mic,
  PencilLine,
  Play,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import clsx from "clsx";
import { api } from "../api/client.js";

const MAX_QUESTIONS = 5;

const roles = [
  { label: "Software Engineer", icon: Code2, note: "Coding projects" },
  { label: "Data Analyst", icon: BarChart3, note: "Data and charts" },
  { label: "AI/ML Intern", icon: BrainCircuit, note: "Models and learning" },
  { label: "General HR Interview", icon: BriefcaseBusiness, note: "Basic HR questions" },
];

const roleExamples = {
  "Software Engineer": {
    project: "a full-stack interview practice app",
    action: "built the screens, connected the backend API, and tested the main user flow",
    result: "students could practice interviews with less confusion",
    learning: "to explain technical work in simple words",
  },
  "Data Analyst": {
    project: "a student performance dashboard",
    action: "cleaned the data, found trends, and created easy charts",
    result: "the important problem areas became clear quickly",
    learning: "to convert data into useful suggestions",
  },
  "AI/ML Intern": {
    project: "a small text classification model",
    action: "prepared the data, trained a baseline model, and checked the results",
    result: "I understood which model worked better and why",
    learning: "to explain accuracy and limitations clearly",
  },
  "General HR Interview": {
    project: "a college team project with a deadline",
    action: "divided tasks, followed up with teammates, and shared progress",
    result: "we completed the work on time",
    learning: "to stay calm and take responsibility",
  },
};

export default function MockInterview({ onSessionComplete }) {
  const [role, setRole] = useState(roles[0].label);
  const [studentName, setStudentName] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const [latestAnalysis, setLatestAnalysis] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");

  const answeredCount = messages.filter((message) => message.role === "user").length;
  const currentQuestion = [...messages].reverse().find((message) => message.role === "assistant")?.content || "";
  const progressPercent = Math.round((answeredCount / MAX_QUESTIONS) * 100);
  const canSend = useMemo(() => answer.trim().length > 0 && sessionId && !loading && !feedback, [answer, feedback, loading, sessionId]);

  async function startInterview() {
    setLoading(true);
    setError("");
    setFeedback(null);
    setLatestAnalysis(null);
    setAnswer("");
    setShowHint(false);
    setShowTyping(false);
    try {
      const data = await api.startInterview({ role, student_name: studentName || null });
      setSessionId(data.session_id);
      setMessages([{ role: "assistant", content: data.question }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendAnswer(answerText) {
    const userAnswer = answerText.trim();
    if (!userAnswer || !sessionId || loading || feedback) return;

    setAnswer("");
    setShowHint(false);
    setMessages((current) => [...current, { role: "user", content: userAnswer }]);
    setLoading(true);
    setError("");
    try {
      const data = await api.submitAnswer({ session_id: sessionId, answer: userAnswer });
      setLatestAnalysis(data.analysis);
      setMessages((current) => [...current, { role: "assistant", content: data.question }]);
      if (data.is_complete) {
        const finalFeedback = await api.getFeedback(sessionId);
        setFeedback(finalFeedback);
        onSessionComplete?.(sessionId);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function submitAnswer(event) {
    event.preventDefault();
    sendAnswer(answer);
  }

  function buildAnswer(type) {
    const example = roleExamples[role];
    if (type === "easy") {
      return `I worked on ${example.project}. I ${example.action}. The result was that ${example.result}.`;
    }
    return `One example is ${example.project}. My job was to make it useful and easy to understand. I ${example.action}. The result was that ${example.result}. I learned ${example.learning}.`;
  }

  function applyAnswer(type) {
    setAnswer(buildAnswer(type));
    setShowTyping(true);
  }

  function startVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice input is not supported here. Please use an answer button.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      setError("Voice input stopped. Please try again or use an answer button.");
    };
    recognition.onresult = (event) => {
      setAnswer(event.results[0][0].transcript);
      setShowTyping(true);
    };
    recognition.start();
  }

  if (feedback) {
    return <FinalFeedback feedback={feedback} onRestart={startInterview} />;
  }

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div className="glass-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-lg bg-mint/15 px-3 py-2 text-sm font-black text-teal-700 dark:text-teal-200">
              <Sparkles size={17} />
              Easy Mode
            </p>
            <h1 className="mt-4 text-3xl font-black sm:text-4xl">Practice interview without confusion</h1>
            <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">Follow 3 simple steps. You can answer by clicking buttons. Typing is optional.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-sm font-black">
            <StepNumber number="1" label="Pick role" active />
            <StepNumber number="2" label="Start" active={Boolean(sessionId)} />
            <StepNumber number="3" label="Answer" active={answeredCount > 0} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-6">
          <section className="glass-card p-5">
            <h2 className="text-xl font-black">1. Pick your role</h2>
            <div className="mt-4 grid gap-3">
              {roles.map((item) => {
                const Icon = item.icon;
                const active = role === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setRole(item.label)}
                    className={clsx(
                      "flex items-center gap-3 rounded-lg border p-4 text-left transition hover:-translate-y-0.5",
                      active ? "border-mint bg-mint/10 shadow-md" : "border-slate-200 bg-white/70 dark:border-slate-800 dark:bg-slate-950/40",
                    )}
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-white text-teal-700 dark:bg-slate-900 dark:text-teal-200">
                      <Icon size={20} />
                    </span>
                    <span>
                      <span className="block font-black">{item.label}</span>
                      <span className="text-sm text-slate-500 dark:text-slate-400">{item.note}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="mt-5 block text-sm font-bold">
              Your name
              <input value={studentName} onChange={(event) => setStudentName(event.target.value)} className="input-field mt-2" placeholder="Optional" />
            </label>

            <button onClick={startInterview} disabled={loading} className="action-button mt-4 w-full text-base disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? <Loader2 className="animate-spin" size={19} /> : <Play size={19} />}
              {sessionId ? "Start Again" : "Start Practice"}
            </button>
          </section>

          {sessionId && (
            <section className="glass-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">Progress</h2>
                <span className="font-black">
                  {answeredCount}/{MAX_QUESTIONS}
                </span>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full rounded-full bg-mint transition-all" style={{ width: `${progressPercent}%` }} />
              </div>
              {latestAnalysis && (
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <SimpleScore label="Confidence" value={latestAnalysis.confidence_score} />
                  <SimpleScore label="Speaking" value={latestAnalysis.communication_score} />
                </div>
              )}
            </section>
          )}
        </div>

        <section className="glass-card overflow-hidden">
          {!sessionId ? (
            <div className="grid min-h-[620px] place-items-center p-6 text-center">
              <div className="max-w-lg">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-lg bg-mint/15 text-mint">
                  <HelpCircle size={32} />
                </span>
                <h2 className="mt-5 text-3xl font-black">What will happen?</h2>
                <div className="mt-5 grid gap-3 text-left">
                  <InfoLine text="AI asks one question." />
                  <InfoLine text="You tap Easy Answer or Better Answer." />
                  <InfoLine text="You get simple score and next question." />
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={submitAnswer} className="flex min-h-[620px] flex-col">
              <div className="bg-slate-950 p-6 text-white dark:bg-white dark:text-slate-950">
                <p className="text-sm font-black text-mint dark:text-teal-700">Question {Math.min(answeredCount + 1, MAX_QUESTIONS)} of {MAX_QUESTIONS}</p>
                <h2 className="mt-3 text-2xl font-black leading-9">{currentQuestion}</h2>
                <p className="mt-3 text-sm text-slate-300 dark:text-slate-600">Answer in 2-3 lines. If you are confused, tap a button below.</p>
              </div>

              <div className="flex-1 space-y-5 p-5">
                <div className="grid gap-3 md:grid-cols-2">
                  <BigChoice
                    icon={PencilLine}
                    title="Easy Answer"
                    text="Simple and short"
                    onClick={() => applyAnswer("easy")}
                    disabled={loading}
                  />
                  <BigChoice
                    icon={Sparkles}
                    title="Better Answer"
                    text="More confident answer"
                    onClick={() => applyAnswer("better")}
                    disabled={loading}
                  />
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <button type="button" onClick={() => setShowHint((current) => !current)} className="secondary-button justify-start text-left">
                    <HelpCircle size={18} />
                    Show Simple Formula
                  </button>
                  <button type="button" onClick={startVoiceInput} className={clsx("secondary-button justify-start text-left", listening && "border-coral text-coral")} disabled={loading}>
                    <Mic size={18} />
                    {listening ? "Listening..." : "Speak Answer"}
                  </button>
                </div>

                {showHint && (
                  <div className="rounded-lg border border-mint/30 bg-mint/10 p-4 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    <strong>Simple formula:</strong> I worked on... + I did... + The result was...
                  </div>
                )}

                {(showTyping || answer) && (
                  <div className="rounded-lg border border-slate-200 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h3 className="font-black">Your answer</h3>
                      <button type="button" onClick={() => setAnswer("")} className="secondary-button px-3 py-2" disabled={!answer}>
                        <RotateCcw size={16} />
                        Clear
                      </button>
                    </div>
                    <textarea
                      value={answer}
                      onChange={(event) => setAnswer(event.target.value)}
                      className="input-field min-h-28 resize-none"
                      placeholder="You can edit this, or type your own answer."
                    />
                    <button disabled={!canSend} className="action-button mt-3 w-full text-base disabled:cursor-not-allowed disabled:opacity-50">
                      {loading ? <Loader2 className="animate-spin" size={19} /> : <Send size={19} />}
                      Send This Answer
                    </button>
                  </div>
                )}

                <button type="button" onClick={() => setShowTyping((current) => !current)} className="w-full rounded-lg border border-dashed border-slate-300 p-3 text-sm font-bold text-slate-600 hover:border-mint hover:text-slate-950 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white">
                  {showTyping ? "Hide typing box" : "I want to type my own answer"}
                </button>
              </div>

              {error && <p className="mx-5 mb-5 rounded-lg bg-red-100 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}
            </form>
          )}
        </section>
      </div>
    </section>
  );
}

function StepNumber({ number, label, active }) {
  return (
    <div className={clsx("rounded-lg border px-3 py-2", active ? "border-mint bg-mint/15 text-teal-800 dark:text-teal-200" : "border-slate-200 bg-white/60 text-slate-500 dark:border-slate-800 dark:bg-slate-950/40")}>
      <span className="block text-lg">{number}</span>
      <span className="block text-xs">{label}</span>
    </div>
  );
}

function InfoLine({ text }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/75 p-4 dark:bg-slate-950/40">
      <CheckCircle2 size={20} className="shrink-0 text-mint" />
      <span className="font-semibold">{text}</span>
    </div>
  );
}

function BigChoice({ icon: Icon, title, text, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-lg border border-slate-200 bg-white/85 p-5 text-left transition hover:-translate-y-0.5 hover:border-mint hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950/45"
    >
      <span className="grid h-12 w-12 place-items-center rounded-lg bg-mint/15 text-mint">
        <Icon size={22} />
      </span>
      <span className="mt-4 block text-xl font-black">{title}</span>
      <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">{text}</span>
    </button>
  );
}

function SimpleScore({ label, value }) {
  return (
    <div className="rounded-lg bg-white/75 p-4 text-center dark:bg-slate-950/40">
      <p className="text-sm font-bold text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-black">{value}</p>
    </div>
  );
}

function FinalFeedback({ feedback, onRestart }) {
  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="glass-card p-6 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-lg bg-mint/15 text-mint">
          <CheckCircle2 size={28} />
        </span>
        <h1 className="mt-4 text-3xl font-black">Practice complete</h1>
        <p className="mx-auto mt-2 max-w-2xl text-slate-600 dark:text-slate-300">{feedback.overall_summary}</p>
        <div className="mx-auto mt-5 grid max-w-md grid-cols-2 gap-3">
          <SimpleScore label="Confidence" value={feedback.confidence_score} />
          <SimpleScore label="Speaking" value={feedback.communication_score} />
        </div>
        <button onClick={onRestart} className="action-button mt-5">
          <Play size={18} />
          Practice Again
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FeedbackList title="Good points" items={feedback.strengths.map((item) => `${item.title}: ${item.detail}`)} />
        <FeedbackList title="Improve this" items={feedback.weaknesses.map((item) => `${item.title}: ${item.detail}`)} />
        <FeedbackList title="Tips" items={feedback.communication_tips} />
        <FeedbackList title="Better answers" items={feedback.better_answer_suggestions} />
      </div>
    </section>
  );
}

function FeedbackList({ title, items }) {
  return (
    <div className="glass-card p-5">
      <h2 className="text-xl font-black">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
        {items.map((item) => (
          <li key={item}>- {item}</li>
        ))}
      </ul>
    </div>
  );
}
