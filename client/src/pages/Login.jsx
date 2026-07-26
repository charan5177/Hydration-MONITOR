import { BarChart3, Droplets, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check that the backend and MongoDB are running.");
    }
  }

  return (
    <div className="app-bg grid min-h-screen place-items-center px-4 py-8">
      <div className="glass grid w-full max-w-5xl overflow-hidden rounded-2xl shadow-glow lg:grid-cols-[1.05fr_0.95fr]">
        <form onSubmit={submit} className="p-8 sm:p-10">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-aqua/10">
            <Droplets className="h-6 w-6 text-aqua" />
          </div>
          <p className="mt-8 text-sm font-black uppercase tracking-[0.18em] text-aqua">Welcome back</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-ink">Login</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">Continue to your hydration dashboard, analytics, reminders, and profile settings.</p>
          <div className="mt-8 grid gap-4">
            <input className="form-input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="form-input" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          {error ? <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">{error}</p> : null}
          <Button className="mt-6 w-full py-3" disabled={loading}>{loading ? "Signing in..." : "Login"}</Button>
          <p className="mt-5 text-center text-sm text-slate-500">New user? <Link className="font-bold text-aqua" to="/register">Register</Link></p>
        </form>
        <aside className="auth-shell hidden p-10 text-white lg:block">
          <h2 className="text-4xl font-black leading-tight">Clinical dashboard, smart recommendations, clean analytics.</h2>
          <p className="mt-4 text-sm leading-7 text-slate-200">A polished health-tech system for final-year engineering evaluation, production deployment, and continued extension.</p>
          <div className="mt-10 grid gap-4">
            <div className="rounded-xl border border-white/10 bg-white/10 p-4">
              <BarChart3 className="h-5 w-5 text-mint" />
              <p className="mt-3 font-bold">Weekly and monthly trends</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 p-4">
              <ShieldCheck className="h-5 w-5 text-mint" />
              <p className="mt-3 font-bold">Dehydration risk prediction</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
