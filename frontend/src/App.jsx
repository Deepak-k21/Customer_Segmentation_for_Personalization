import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LandingPage from "./pages/LandingPage";
import AdminLogin from "./pages/AdminLogin";
import DashboardPage from "./pages/DashboardPage";
import ResearchPage from "./pages/ResearchPage";
import { getToken, setToken } from "./lib/api";

const ToastStack = ({ toasts }) => (
  <div className="pointer-events-none fixed right-4 top-24 z-[80] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3">
    <AnimatePresence>
      {toasts.map((toast) => (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, x: 40, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 30, scale: 0.96 }}
          className={`glass-card pointer-events-auto border px-4 py-3 text-sm shadow-2xl ${
            toast.type === "error"
              ? "border-rose-400/40"
              : toast.type === "success"
                ? "border-cyan-400/40"
                : "border-slate-300 dark:border-white/"
          }`}
        >
          <p className="font-semibold text-slate-900 dark:text-white/95">{toast.title}</p>
          <p className="mt-1 text-slate-700 dark:text-slate-300">{toast.message}</p>
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

const ProtectedRoute = ({ isAuthenticated, children }) => {
  if (!isAuthenticated) {
    return <Navigate to="/admin-login" replace />;
  }
  return children;
};

const AnimatedRoutes = ({ isAuthenticated, onLogin, onLogout, notify }) => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/research" element={<ResearchPage />} />
        <Route path="/admin-login" element={<AdminLogin onLogin={onLogin} notify={notify} />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <DashboardPage notify={notify} onLogout={onLogout} />
            </ProtectedRoute>
          }
        />
        <Route path="/predict" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

function AppShell() {
  const [theme, setTheme] = useState(() => localStorage.getItem("retail_theme") || "dark");
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getToken()));
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("retail_theme", theme);
  }, [theme]);

  const notify = useMemo(
    () => (title, message, type = "info") => {
      const id = crypto.randomUUID();
      setToasts((current) => [...current, { id, title, message, type }]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, 3600);
    },
    [],
  );

  const handleLogin = (token) => {
    setToken(token);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setToken(null);
    setIsAuthenticated(false);
    notify("Session ended", "Admin access has been safely closed.", "success");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-500">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl animate-float-slow" />
        <div className="absolute right-[-6rem] top-32 h-96 w-96 rounded-full bg-indigo-500/25 blur-3xl animate-float-medium" />
        <div className="absolute bottom-[-5rem] left-1/3 h-80 w-80 rounded-full bg-fuchsia-500/15 blur-3xl animate-float-fast" />
        <div className="grid-pattern absolute inset-0 opacity-40" />
        <div className="aurora absolute inset-0 opacity-80" />
      </div>

      <Navbar
        isAuthenticated={isAuthenticated}
        theme={theme}
        onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
        onLogout={handleLogout}
      />

      <ToastStack toasts={toasts} />

      <main className="relative z-10 px-4 pb-16 pt-24 sm:px-6 lg:px-8">
        <AnimatedRoutes isAuthenticated={isAuthenticated} onLogin={handleLogin} onLogout={handleLogout} notify={notify} />
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
