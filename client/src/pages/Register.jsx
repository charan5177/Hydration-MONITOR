import { Activity, CloudSun, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Use at least 8 characters for the password.");
      return;
    }
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create account. Check that the backend and MongoDB are running.");
    }
  }

  return (
    <div className="app-bg grid min-h-screen place-items-center px-4 py-8">
      <div className="glass grid w-full max-w-5xl overflow-hidden rounded-2xl shadow-glow lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="auth-shell hidden p-10 text-white lg:block">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/12">
            <Activity className="h-6 w-6 text-mint" />
          </div>
          <h2 className="mt-10 text-4xl font-black leading-tight">Adaptive hydration intelligence for everyday health.</h2>
          <p className="mt-4 text-sm leading-7 text-slate-200">Build a personalized profile and see water intake goals change with weather, activity, and body metrics.</p>
          <div className="mt-10 grid gap-4">
            <div className="rounded-xl border border-white/10 bg-white/10 p-4">
              <CloudSun className="h-5 w-5 text-mint" />
              <p className="mt-3 font-bold">Weather-aware goals</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 p-4">
              <ShieldCheck className="h-5 w-5 text-mint" />
              <p className="mt-3 font-bold">Risk scoring and reminders</p>
            </div>
          </div>
        </aside>
        <form onSubmit={submit} className="p-8 sm:p-10">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-aqua">Create profile</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-ink">Create Account</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">Register to access your real MongoDB-backed dashboard, analytics, reminders, and profile settings.</p>
          <div className="mt-8 grid gap-4">
            <input className="form-input" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="form-input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input className="form-input" placeholder="Password (min 8 characters)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          {error ? <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">{error}</p> : null}
          <Button className="mt-6 w-full py-3" disabled={loading}>{loading ? "Creating..." : "Register & Continue"}</Button>
          <p className="mt-5 text-center text-sm text-slate-500">Already have account? <Link className="font-bold text-aqua" to="/login">Login</Link></p>
        </form>
      </div>
    </div>
  );
}
