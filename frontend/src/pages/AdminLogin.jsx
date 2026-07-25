import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

export default function AdminLogin({ onLogin, notify }) {
  const [form, setForm] = useState({ username: "admin", password: "admin123" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/login", form);
      onLogin(data.access_token);
      notify("Login successful", "Protected retail dashboard unlocked.", "success");
      navigate("/dashboard");
    } catch (error) {
      notify("Login failed", error.response?.data?.detail || "Unable to verify admin credentials.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex min-h-[75vh] max-w-6xl items-center">
      <div className="grid w-full gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="glass-panel rounded-[2rem] p-8 sm:p-10">
          <div className="inline-flex rounded-2xl bg-cyan-400/12 p-4 text-cyan-200">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="mt-6 font-display text-4xl text-slate-900 dark:text-white">Secure Admin Login</h1>
          <p className="mt-4 leading-8 text-slate-700 dark:text-slate-300">
            Access the full decision support system, add business records, manage customer profiles, generate reports, and review AI-driven
            marketing actions for the retail store.
          </p>
          <div className="mt-8 space-y-4">
            {[
              "JWT-based protected dashboard access",
              "Real store finance, customer, and inventory controls",
              "MBA research page and export-ready summaries",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl border border-slate-300 dark:border-white/ bg-slate-950/30 px-4 py-3 text-slate-800 dark:text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_15px_rgba(103,232,249,0.9)]" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass-panel rounded-[2rem] p-8 sm:p-10">
          <p className="text-xs uppercase tracking-[0.32em] text-indigo-200">Admin Access</p>
          <h2 className="mt-3 font-display text-3xl text-slate-900 dark:text-white">Enter credentials to continue</h2>

          <div className="mt-8 space-y-6">
            <label className="block">
              <span className="input-label">
                <UserRound className="h-4 w-4" />
                Username
              </span>
              <input
                value={form.username}
                onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
                className="input-field"
                placeholder="admin"
              />
            </label>

            <label className="block">
              <span className="input-label">
                <LockKeyhole className="h-4 w-4" />
                Password
              </span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className="input-field"
                placeholder="admin123"
              />
            </label>
          </div>

          <button type="submit" disabled={loading} className="ripple-button mt-8 w-full justify-center disabled:opacity-70">
            {loading ? "Authorizing..." : "Open Dashboard"}
            <ArrowRight className="h-4 w-4" />
          </button>


        </form>
      </div>
    </motion.section>
  );
}
