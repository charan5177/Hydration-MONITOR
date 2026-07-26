import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const weekly = [
  { day: "Mon", intake: 2400, goal: 3000, activity: 4200, heat: 30 },
  { day: "Tue", intake: 3100, goal: 3200, activity: 6900, heat: 33 },
  { day: "Wed", intake: 2800, goal: 3300, activity: 5400, heat: 34 },
  { day: "Thu", intake: 3600, goal: 3500, activity: 8100, heat: 35 },
  { day: "Fri", intake: 2950, goal: 3200, activity: 4800, heat: 31 },
  { day: "Sat", intake: 3900, goal: 3700, activity: 10200, heat: 36 },
  { day: "Sun", intake: 3400, goal: 3500, activity: 7600, heat: 34 }
];

export default function Analytics() {
  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-black">Analytics</h1>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="glass rounded-lg p-6 shadow-glow">
          <h2 className="text-xl font-black">Activity vs Hydration</h2>
          <div className="mt-5 h-80">
            <ResponsiveContainer>
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="day" /><YAxis /><Tooltip />
                <Line type="monotone" dataKey="intake" stroke="#12c2e9" strokeWidth={3} />
                <Line type="monotone" dataKey="activity" stroke="#28e7a8" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="glass rounded-lg p-6 shadow-glow">
          <h2 className="text-xl font-black">Weather Impact</h2>
          <div className="mt-5 h-80">
            <ResponsiveContainer>
              <AreaChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="day" /><YAxis /><Tooltip />
                <Area dataKey="heat" fill="#12c2e9" fillOpacity={0.25} stroke="#12c2e9" />
                <Area dataKey="goal" fill="#28e7a8" fillOpacity={0.18} stroke="#28e7a8" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
