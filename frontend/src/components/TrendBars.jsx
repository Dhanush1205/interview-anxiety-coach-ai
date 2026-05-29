export default function TrendBars({ values = [] }) {
  const data = values.length ? values : [62, 68, 71, 76, 81];
  return (
    <div className="flex h-40 items-end gap-3">
      {data.map((value, index) => (
        <div key={`${value}-${index}`} className="flex flex-1 flex-col items-center gap-2">
          <div className="w-full rounded-t-lg bg-gradient-to-t from-mint to-coral transition-all" style={{ height: `${Math.max(18, value)}%` }} />
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{value}</span>
        </div>
      ))}
    </div>
  );
}
