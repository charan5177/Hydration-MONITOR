import { Activity, BarChart3, Droplets, Home, LogOut, Settings, Shield, Target, User } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/track", label: "Water Tracking", icon: Droplets },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/recommendation", label: "Goal", icon: Target },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/admin", label: "Admin", icon: Shield }
];

export default function Layout() {
  const { logout } = useAuth();
  return (
    <div className="app-bg min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-slate-200/70 bg-white/90 shadow-[12px_0_40px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/80 lg:flex lg:flex-col">
        <div className="p-5">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-ink text-white shadow-sm"><Activity /></div>
            <div>
              <p className="font-black text-ink dark:text-white">Smart Hydration</p>
              <p className="text-xs font-semibold text-slate-500">Clinical intelligence</p>
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 px-5 pb-4">
          <nav className="grid gap-2">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${isActive ? "bg-ink text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"}`}>
                <item.icon className="h-4 w-4" /> {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-slate-200 p-5 dark:border-white/10">
          <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 font-bold text-slate-600 transition hover:border-aqua/40 hover:text-ink dark:border-white/10 dark:bg-white/10">
          <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>
      <main className="min-h-screen p-4 lg:ml-72 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
