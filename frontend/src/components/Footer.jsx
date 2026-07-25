export default function Footer() {
  return (
    <footer className="relative z-10 mt-8 border-t border-slate-300 dark:border-white/ px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-slate-800 dark:text-slate-200">AI-Based Customer Segmentation and Marketing Decision Support System</p>
          <p>Designed for a single clothing retail store operating in a mall environment.</p>
        </div>
        <div className="text-left md:text-right">
          <p>MBA Final Year Project</p>
          <p>React, TailwindCSS, Framer Motion, FastAPI, MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
