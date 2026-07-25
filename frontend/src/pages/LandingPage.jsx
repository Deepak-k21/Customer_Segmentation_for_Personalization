import { motion } from "framer-motion";
import { ArrowRight, BrainCircuit, ChartColumnBig, CircleDollarSign, Layers3, ShieldCheck, Store } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: Store,
    title: "Real Shop Operations",
    description: "Track daily mall-store income, category-wise sales, salaries, rent, utilities, stock spend, and net profitability.",
  },
  {
    icon: BrainCircuit,
    title: "AI Customer Analytics",
    description: "Segment every shopper into actionable retail groups with auto-generated behavior insight and campaign suggestions.",
  },
  {
    icon: ChartColumnBig,
    title: "Decision Dashboard",
    description: "Monitor revenue, expenses, profit trends, growth rate, alerts, and inventory movement from a single control center.",
  },
  {
    icon: CircleDollarSign,
    title: "Financial Analysis",
    description: "Review monthly profit, expense mix, loss warnings, and performance signals for smarter daily management.",
  },
  {
    icon: Layers3,
    title: "Marketing Insight Cards",
    description: "See recommended offers, channels, retention tactics, and product pushes by segment with animated insight panels.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Admin Workspace",
    description: "Protected routes and token-based sign-in keep business controls available only to the retail administrator.",
  },
];

export default function LandingPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-7xl">
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-300 dark:border-white/10 bg-slate-200/50 dark:bg-slate-900/40 px-6 py-10 shadow-2xl backdrop-blur-2xl sm:px-10 lg:px-14 lg:py-16">
        <div className="absolute -left-16 top-10 h-44 w-44 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-indigo-500/25 blur-3xl" />

        <div className="relative grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-cyan-800 dark:text-cyan-200">
              Premium Retail Analytics
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="mt-6 max-w-4xl font-display text-4xl font-semibold leading-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              AI-Based Customer Segmentation and Marketing Decision Support System for a Clothing Retail Store
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-6 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-300 sm:text-lg">
              Built for a single clothing shop inside a shopping mall, this application combines customer intelligence, finance tracking,
              inventory insight, marketing recommendations, and MBA-ready research documentation in one business-usable platform.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link to="/admin-login" className="ripple-button">
                Open Admin Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/research" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-white/20 px-6 py-3 font-semibold text-slate-700 dark:text-slate-300 transition-all hover:bg-slate-100 dark:hover:bg-white/5">
                View MBA Research Page
              </Link>
            </motion.div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Business Modules", value: "11+" },
                { label: "Customer Segments", value: "5" },
                { label: "Core Outputs", value: "Dashboard + Reports" },
              ].map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.24 + index * 0.08 }}
                  className="glass-panel rounded-3xl p-5"
                >
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">{item.label}</p>
                  <p className="mt-3 font-display text-2xl text-slate-900 dark:text-white">{item.value}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="relative">
            <motion.div
              animate={{ y: [0, -14, 0], rotate: [0, 1.5, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="glass-panel relative rounded-[2rem] p-6"
            >
              <div className="flex items-center justify-between">
                <p className="font-display text-lg text-slate-900 dark:text-white">Store Command View</p>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">Live Ready</span>
              </div>
              <div className="mt-6 space-y-4">
                {[
                  { label: "Today Sales", value: "Rs. 35,600" },
                  { label: "Net Profit", value: "Rs. 12,770" },
                  { label: "High Value Segment", value: "VIP Women Buyers" },
                  { label: "Stock Push", value: "Promote Kids Category" },
                ].map((row) => (
                  <div key={row.label} className="rounded-2xl border border-slate-300 dark:border-white/10 bg-slate-100/50 dark:bg-slate-950/35 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{row.label}</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{row.value}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="glass-panel absolute -bottom-8 -left-6 hidden max-w-xs rounded-[1.75rem] p-5 lg:block"
            >
              <p className="text-xs uppercase tracking-[0.28em] text-fuchsia-800 dark:text-fuchsia-300">Marketing Signal</p>
              <p className="mt-2 font-display text-lg text-slate-900 dark:text-white">WhatsApp flash offer recommended for discount-oriented shoppers this week.</p>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.article
              key={feature.title}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ delay: index * 0.05 }}
              className="feature-card group"
            >
              <div className="feature-icon">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-5 font-display text-2xl text-slate-900 dark:text-white">{feature.title}</h2>
              <p className="mt-3 leading-7 text-slate-700 dark:text-slate-300">{feature.description}</p>
            </motion.article>
          );
        })}
      </section>
    </motion.div>
  );
}
