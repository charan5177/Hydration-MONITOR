import { Calculator } from "lucide-react";
import { useMemo, useState } from "react";
import Button from "../components/Button";

function calculate(form) {
  const base = form.weightKg * 35;
  const weather = form.temperatureC >= 34 ? 650 : form.temperatureC >= 29 ? 450 : 0;
  const activity = form.activityMinutes * 12 + Math.floor(form.steps / 1000) * 60;
  return Math.round(base + weather + activity);
}

export default function GoalRecommendation() {
  const [form, setForm] = useState({ weightKg: 70, temperatureC: 35, activityMinutes: 45, steps: 7000 });
  const goal = useMemo(() => calculate(form), [form]);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="glass rounded-lg p-6 shadow-glow">
        <h1 className="text-3xl font-black">Goal Recommendation</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {Object.entries(form).map(([key, value]) => (
            <label key={key} className="text-sm font-bold capitalize text-slate-500">
              {key.replace(/([A-Z])/g, " $1")}
              <input className="mt-2 w-full rounded-lg border border-slate-200 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-white/10" type="number" value={value} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })} />
            </label>
          ))}
        </div>
        <Button className="mt-6"><Calculator className="h-4 w-4" /> Calculate</Button>
      </section>
      <section className="glass rounded-lg p-6 shadow-glow">
        <p className="text-sm font-black text-cyan-600">Recommended daily intake</p>
        <p className="mt-4 text-7xl font-black">{goal}ml</p>
        <div className="mt-6 space-y-3 text-slate-600 dark:text-slate-300">
          <p>Base = body weight x 35ml.</p>
          <p>Weather adjustment increases when temperature crosses heat thresholds.</p>
          <p>Activity bonus uses duration and step count to compensate fluid loss.</p>
        </div>
      </section>
    </div>
  );
}
