export default function ProgressRing({ value = 0 }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="relative grid h-52 w-52 place-items-center rounded-full" style={{ background: `conic-gradient(#12c2e9 0 ${pct}%, #dbeafe ${pct}% 100%)` }}>
      <div className="absolute inset-5 rounded-full bg-white dark:bg-slate-950" />
      <div className="relative text-center">
        <p className="text-5xl font-black">{Math.round(pct)}%</p>
        <p className="text-sm font-semibold text-slate-500">complete</p>
      </div>
    </div>
  );
}
