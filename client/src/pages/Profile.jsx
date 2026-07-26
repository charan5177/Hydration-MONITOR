import { Save } from "lucide-react";
import { useState } from "react";
import { api } from "../api/http";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(user?.profile || { age: 21, gender: "male", heightCm: 175, weightKg: 70, lifestyle: "active", city: "Hyderabad", countryCode: "IN" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save() {
    setMessage("");
    setError("");
    try {
      const { data } = await api.patch("/users/profile", { profile });
      setUser(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));
      setMessage("Profile saved to MongoDB.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save profile. Check backend and MongoDB connection.");
    }
  }

  return (
    <section className="glass rounded-lg p-6 shadow-glow">
      <h1 className="text-3xl font-black">Profile Settings</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {Object.entries(profile).map(([key, value]) => (
          <label key={key} className="text-sm font-bold capitalize text-slate-500">
            {key.replace(/([A-Z])/g, " $1")}
            <input className="mt-2 w-full rounded-lg border border-slate-200 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-white/10" value={value || ""} onChange={(e) => setProfile({ ...profile, [key]: ["age", "heightCm", "weightKg"].includes(key) ? Number(e.target.value) : e.target.value })} />
          </label>
        ))}
      </div>
      {message ? <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">{message}</p> : null}
      {error ? <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600">{error}</p> : null}
      <Button className="mt-6" onClick={save}><Save className="h-4 w-4" /> Save Profile</Button>
    </section>
  );
}
