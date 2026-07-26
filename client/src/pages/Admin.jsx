import { useEffect, useState } from "react";
import { api } from "../api/http";

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/admin/overview").then(({ data }) => setData(data)).catch((err) => {
      setError(err.response?.data?.message || "Admin data unavailable. Your account may not have admin access.");
    });
  }, []);

  if (error) {
    return <div className="glass rounded-2xl p-6 text-rose-600 shadow-glow"><h1 className="text-2xl font-black">Admin unavailable</h1><p className="mt-2 font-semibold">{error}</p></div>;
  }

  if (!data) {
    return <div className="glass rounded-2xl p-6 font-bold text-slate-600 shadow-glow">Loading admin analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-black">Admin Dashboard</h1>
      <div className="grid gap-5 md:grid-cols-3">
        <div className="glass rounded-lg p-5 shadow-glow"><p className="text-sm font-bold text-slate-500">Users</p><p className="mt-2 text-3xl font-black">{data.users}</p></div>
        <div className="glass rounded-lg p-5 shadow-glow"><p className="text-sm font-bold text-slate-500">Hydration Logs</p><p className="mt-2 text-3xl font-black">{data.hydrationLogs}</p></div>
        <div className="glass rounded-lg p-5 shadow-glow"><p className="text-sm font-bold text-slate-500">Activity Logs</p><p className="mt-2 text-3xl font-black">{data.activityLogs}</p></div>
      </div>
      <section className="glass rounded-lg p-6 shadow-glow">
        <h2 className="text-xl font-black">Recent Users</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="text-slate-500"><tr><th className="py-3">Name</th><th>Email</th><th>Role</th><th>Streak</th></tr></thead>
            <tbody>
              {(data.latestUsers || []).map((user) => (
                <tr key={user.email || user.name} className="border-t border-slate-200/70 dark:border-white/10">
                  <td className="py-3 font-bold">{user.name}</td><td>{user.email || "not available"}</td><td>{user.role}</td><td>{user.streak || 0}</td>
                </tr>
              ))}
              {data.latestUsers?.length === 0 ? <tr><td className="py-3 text-slate-500" colSpan="4">No users found.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
