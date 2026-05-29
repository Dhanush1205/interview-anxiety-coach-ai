export default function ScoreRing({ label, value, tone = "mint" }) {
  const color = tone === "coral" ? "#f97372" : "#14b8a6";
  return (
    <div className="flex items-center gap-4">
      <div
        className="grid h-20 w-20 place-items-center rounded-full text-lg font-black"
        style={{
          background: `conic-gradient(${color} ${value * 3.6}deg, rgba(148, 163, 184, 0.22) 0deg)`,
        }}
      >
        <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-slate-950 dark:bg-slate-950 dark:text-white">{value}</span>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">Score out of 100</p>
      </div>
    </div>
  );
}
