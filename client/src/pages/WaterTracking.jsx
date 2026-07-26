import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/http";
import Button from "../components/Button";
import ProgressRing from "../components/ProgressRing";

export default function WaterTracking() {
  const [today, setToday] = useState(null);
  const [amount, setAmount] = useState(250);
  const [error, setError] = useState("");

  async function loadToday() {
    const { data } = await api.get("/hydration/today");
    setToday(data);
  }

  useEffect(() => {
    loadToday().catch((err) => setError(err.response?.data?.message || "Could not load hydration data."));
  }, []);

  async function addWater(value = amount) {
    setError("");
    try {
      await api.post("/hydration/intake", { amountMl: Number(value), source: "quick_add" });
      await loadToday();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save water intake.");
    }
  }

  const goal = today?.goal?.finalGoalMl || 0;
  const consumed = today?.goal?.consumedMl || 0;

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <section className="glass rounded-lg p-6 shadow-glow">
        <h1 className="text-3xl font-black">Water Intake Tracker</h1>
        <div className="mt-8 grid place-items-center"><ProgressRing value={goal ? (consumed / goal) * 100 : 0} /></div>
        <p className="mt-5 text-center text-2xl font-black">{consumed}ml / {goal}ml</p>
        {error ? <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600">{error}</p> : null}
      </section>
      <section className="glass rounded-lg p-6 shadow-glow">
        <h2 className="text-xl font-black">Quick Add</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[250, 500, 750, 1000].map((value) => (
            <Button key={value} variant="secondary" onClick={() => addWater(value)}>{value === 1000 ? "1L" : `${value}ml`}</Button>
          ))}
        </div>
        <div className="mt-8">
          <label className="text-sm font-bold text-slate-500">Manual quantity</label>
          <div className="mt-2 flex gap-3">
            <input className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-white/10" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Button onClick={() => addWater()}><Plus className="h-4 w-4" /> Add</Button>
          </div>
        </div>
        <div className="mt-8">
          <h3 className="font-black">Today&apos;s history</h3>
          <div className="mt-3 grid gap-2">
            {(today?.logs || []).map((log) => (
              <div key={log._id} className="flex items-center justify-between rounded-lg bg-white/70 px-4 py-3 text-sm font-semibold dark:bg-white/10">
                <span>{new Date(log.consumedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                <span>{log.amountMl}ml</span>
              </div>
            ))}
            {today?.logs?.length === 0 ? <p className="text-sm text-slate-500">No water intake recorded today.</p> : null}
          </div>
        </div>
      </section>
    </div>
  );
}
