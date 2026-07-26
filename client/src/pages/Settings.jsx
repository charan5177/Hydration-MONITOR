import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export default function Settings() {
  const [dark, setDark] = useState(document.documentElement.classList.contains("dark"));
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <section className="glass rounded-lg p-6 shadow-glow">
      <h1 className="text-3xl font-black">Settings</h1>
      <button onClick={() => setDark(!dark)} className="mt-6 flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 font-bold dark:border-white/10">
        {dark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        {dark ? "Dark mode enabled" : "Light mode enabled"}
      </button>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-white/70 p-5 dark:bg-white/10">
          <p className="font-black">Smart Reminders</p>
          <p className="mt-1 text-sm text-slate-500">Missed hydration, heat-based, and goal completion reminders.</p>
        </div>
        <div className="rounded-lg bg-white/70 p-5 dark:bg-white/10">
          <p className="font-black">Privacy</p>
          <p className="mt-1 text-sm text-slate-500">Health metrics are used only for hydration recommendation.</p>
        </div>
      </div>
    </section>
  );
}
