import { motion } from "framer-motion";
import { Activity, BarChart3, CloudSun, Droplets, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/Button";

export default function Landing() {
  return (
    <div className="app-bg min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3 font-black">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink text-white"><Droplets /></span>
          Smart Hydration
        </div>
        <div className="flex gap-3">
          <Link to="/login"><Button variant="secondary">Login</Button></Link>
          <Link to="/register"><Button>Register</Button></Link>
        </div>
      </header>
      <main className="mx-auto grid min-h-[calc(100vh-88px)] max-w-7xl items-center gap-10 px-6 pb-10 lg:grid-cols-[1.05fr_0.95fr]">
        <section>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="font-black text-cyan-600">Final-year engineering health-tech project</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mt-3 max-w-4xl text-5xl font-black leading-tight md:text-7xl">
            Smart Hydration Monitoring System
          </motion.h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            Personalized water intake recommendations using body metrics, real-time weather conditions, activity tracking, dehydration risk prediction, and analytics.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login"><Button className="px-6 py-3"><Sparkles className="h-4 w-4" /> Launch App</Button></Link>
            <Link to="/register"><Button variant="secondary" className="px-6 py-3">Create Account</Button></Link>
          </div>
        </section>
        <section className="glass rounded-lg p-5 shadow-glow">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["Weather Intelligence", CloudSun, "Adds heat and humidity based water bonus."],
              ["Activity Sync", Activity, "Uses steps, calories, duration, and intensity."],
              ["Risk Prediction", ShieldCheck, "Low, moderate, and high dehydration risk."],
              ["Analytics", BarChart3, "Daily, weekly, and monthly insight charts."]
            ].map(([title, Icon, text]) => (
              <div key={title} className="rounded-lg bg-white/70 p-5 dark:bg-white/10">
                <Icon className="h-8 w-8 text-cyan-500" />
                <h3 className="mt-5 font-black">{title}</h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
