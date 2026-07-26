import { Activity, CloudSun, Droplets, Flame, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../api/http";
import ProgressRing from "../components/ProgressRing";

const emptyWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({ day, intake: 0, goal: 0 }));

function Card({ icon: Icon, label, value, helper }) {
  return (
    <div className="glass rounded-lg p-5 shadow-glow">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-black capitalize">{value}</p>
        </div>
        {Icon ? <Icon className="h-6 w-6 text-cyan-500" /> : null}
      </div>
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{helper}</p>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [chartData, setChartData] = useState(emptyWeek);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/hydration/today"),
      api.get("/analytics/overview").catch(() => ({ data: { hydration: [], goals: [] } }))
    ]).then(([todayResponse, analyticsResponse]) => {
      setData(todayResponse.data);
      const byDate = analyticsResponse.data.hydration || [];
      const goals = analyticsResponse.data.goals || [];
      const nextChart = byDate.slice(-7).map((item) => {
        const goal = goals.find((entry) => entry.date === item._id);
        return { day: item._id.slice(5), intake: item.totalMl, goal: goal?.finalGoalMl || 0 };
      });
      setChartData(nextChart.length ? nextChart : emptyWeek);
    }).catch((err) => {
      setError(err.response?.data?.message || "Could not load dashboard data. Please login again and confirm MongoDB/backend are running.");
    });
  }, []);

  if (error) {
    return <div className="glass rounded-2xl p-6 text-rose-600 shadow-glow"><h1 className="text-2xl font-black">Dashboard unavailable</h1><p className="mt-2 font-semibold">{error}</p></div>;
  }

  if (!data) {
    return <div className="glass rounded-2xl p-6 font-bold text-slate-600 shadow-glow">Loading real hydration data...</div>;
  }

  const { goal, weather } = data;
  const badges = data.badges?.length ? data.badges : ["First Login"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-black text-cyan-600">Today</p>
          <h1 className="text-4xl font-black">Hydration Dashboard</h1>
        </div>
        <div className="rounded-lg bg-emerald-500 px-4 py-2 font-bold text-white">{data.reminder}</div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Card icon={Droplets} label="Daily Goal" value={`${goal.finalGoalMl}ml`} helper="Weather and activity adjusted" />
        <Card icon={Activity} label="Consumed" value={`${goal.consumedMl}ml`} helper={`${goal.remainingMl}ml remaining`} />
        <Card icon={CloudSun} label="Weather" value={`${weather.temperatureC}C`} helper={`${weather.condition}, ${weather.humidity}% humidity`} />
        <Card icon={Flame} label="Risk" value={goal.riskLevel} helper={`Hydration score ${goal.hydrationScore}/100`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <section className="glass grid place-items-center rounded-lg p-6 shadow-glow">
          <ProgressRing value={goal.hydrationScore} />
          <div className="mt-5 grid w-full grid-cols-2 gap-3">
            <div className="rounded-lg bg-white/70 p-4 text-center dark:bg-white/10">
              <p className="text-sm text-slate-500">Heat intensity</p>
              <p className="text-xl font-black capitalize">{weather.heatIntensity}</p>
            </div>
            <div className="rounded-lg bg-white/70 p-4 text-center dark:bg-white/10">
              <p className="text-sm text-slate-500">Streak</p>
              <p className="text-xl font-black">7 days</p>
            </div>
          </div>
        </section>
        <section className="glass rounded-lg p-6 shadow-glow">
          <h2 className="text-xl font-black">Weekly Intake vs Goal</h2>
          <div className="mt-5 h-80">
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="goal" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="intake" fill="#12c2e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="glass rounded-lg p-6 shadow-glow">
        <h2 className="flex items-center gap-2 text-xl font-black"><Trophy className="text-amber-500" /> Achievements</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {badges.map((badge) => <span key={badge} className="rounded-lg bg-white/70 px-4 py-2 font-bold dark:bg-white/10">{badge}</span>)}
        </div>
      </section>
    </div>
  );
}
