import { motion } from "framer-motion";
import { LayoutDashboard, LogIn, LogOut, MoonStar, ScrollText, Sparkles, SunMedium } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

const navItems = [
  { label: "Overview", path: "/" },
  { label: "Research", path: "/research" },
  { label: "Dashboard", path: "/dashboard" },
];

export default function Navbar({ isAuthenticated, theme, onToggleTheme, onLogout }) {
  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-slate-300 dark:border-white/ bg-slate-950/55 px-4 py-3 backdrop-blur-2xl shadow-[0_25px_80px_rgba(8,15,35,0.45)] dark:bg-slate-950/55 light:bg-slate-200/30 dark:bg-white/">
        <Link to="/" className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-400 shadow-[0_0_24px_rgba(34,211,238,0.35)]">
            <Sparkles className="h-5 w-5 text-slate-900 dark:text-white" />
          </div>
          <div>
            <p className="font-display text-sm uppercase tracking-[0.3em] text-cyan-300">MBA Project</p>
            <p className="font-display text-sm font-semibold text-slate-100 dark:text-slate-100 light:text-slate-900">Retail AI Decision Support</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-slate-200/30 dark:bg-white/ text-slate-900 dark:text-white shadow-[0_0_20px_rgba(99,102,241,0.25)]"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-200/30 dark:bg-white/ hover:text-slate-900 dark:text-white"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onToggleTheme} className="icon-button">
            {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
          </button>

          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="hidden items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:border-cyan-300/60 hover:bg-cyan-400/20 md:flex">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button type="button" onClick={onLogout} className="icon-button text-rose-200 hover:text-slate-900 dark:text-white">
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link to="/admin-login" className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-slate-200/30 dark:bg-white/ px-4 py-2 text-sm font-semibold text-slate-900 dark:text-white transition hover:border-cyan-300/50 hover:bg-slate-200/30 dark:bg-white/">
              <LogIn className="h-4 w-4" />
              Admin Login
            </Link>
          )}

          <Link to="/research" className="hidden icon-button md:inline-flex">
            <ScrollText className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
