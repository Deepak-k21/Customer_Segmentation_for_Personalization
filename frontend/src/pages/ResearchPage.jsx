import { motion } from "framer-motion";
import { BookOpenText, ChartColumnBig, Database, FileText, Goal, Lightbulb, SearchCheck, Wrench } from "lucide-react";

const sections = [
  {
    title: "Problem Statement",
    icon: FileText,
    body:
      "Clothing retail stores in shopping malls often manage sales, expenses, and customer relationships using fragmented manual practices. This limits the ability of the shop owner to identify profitable customer groups, respond to falling sales trends, and make timely marketing decisions. The present study addresses this gap by designing an AI-based decision support application for a single-store retail environment.",
  },
  {
    title: "Objectives",
    icon: Goal,
    body:
      "The project aims to record daily business operations, analyse customer purchasing behaviour, classify customers into meaningful retail segments, support marketing decision-making, monitor financial performance, and generate managerial reports suitable for business planning and MBA academic evaluation.",
  },
  {
    title: "System Overview",
    icon: BookOpenText,
    body:
      "The proposed system integrates shop management, customer management, AI-driven segmentation, inventory insight, business analytics, financial analysis, smart alerts, report generation, and secure administration. The platform is intended for use by the store administrator and reflects real mall-shop operating conditions rather than a generic e-commerce model.",
  },
  {
    title: "Methodology",
    icon: SearchCheck,
    body:
      "The research adopts descriptive and analytical methodology. Descriptive analysis is used to observe store-level sales, expenses, and customer activity. Analytical logic is applied through rule-based customer segmentation and retail performance interpretation to convert raw data into actionable recommendations. This blended approach supports managerial understanding as well as practical decision-making.",
  },
  {
    title: "Data Collection",
    icon: Database,
    body:
      "The system is designed to collect daily store income, expense heads such as rent, stock, salary, utilities, and marketing spend, along with customer name, age, gender, purchase amount, visit frequency, category preference, and visit dates. These variables are sufficient to support segmentation, profitability analysis, and campaign guidance for a clothing retail setting.",
  },
  {
    title: "Tools Used",
    icon: Wrench,
    body:
      "The application uses React and TailwindCSS for the user interface, Framer Motion for interactive animations, FastAPI for backend APIs, MongoDB with JSON fallback for storage, and Recharts for graphical analytics. JWT-based authentication secures the dashboard. The technical stack was selected for scalability, usability, and academic demonstrability.",
  },
  {
    title: "Findings",
    icon: ChartColumnBig,
    body:
      "The system demonstrates that customer groups in a clothing store can be converted into distinct managerial categories such as high value, regular, low value, discount-oriented, and new customers. Financial dashboards show how profit can be influenced by stock-heavy days and marketing spend. Inventory insight further reveals which category requires promotion and which category deserves higher stock planning.",
  },
  {
    title: "Suggestions",
    icon: Lightbulb,
    body:
      "Store management should use segment-wise WhatsApp or SMS campaigns instead of generic promotions, maintain tighter control on expense ratio during weak sales periods, review inactive customers through reactivation offers, and align stock decisions with the most sold product category. Continued data entry will improve the quality of future business decisions.",
  },
];

export default function ResearchPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-6xl">
      <section className="glass-panel rounded-[2rem] px-6 py-10 sm:px-10">
        <p className="text-xs uppercase tracking-[0.32em] text-cyan-300">MBA Research Documentation</p>
        <h1 className="mt-4 font-display text-4xl text-slate-900 dark:text-white sm:text-5xl">Academic Study Page</h1>
        <p className="mt-5 max-w-4xl leading-8 text-slate-700 dark:text-slate-300">
          This page presents the academic framing for the final year MBA project titled{" "}
          <span className="font-semibold text-slate-900 dark:text-white">AI-Based Customer Segmentation and Marketing Decision Support System for a Clothing Retail Store</span>.
        </p>
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        {sections.map((section, index) => {
          const Icon = section.icon;
          return (
            <motion.article
              key={section.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: index * 0.04 }}
              className="feature-card"
            >
              <div className="feature-icon">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-5 font-display text-2xl text-slate-900 dark:text-white">{section.title}</h2>
              <p className="mt-4 leading-8 text-slate-700 dark:text-slate-300">{section.body}</p>
            </motion.article>
          );
        })}
      </section>

      <motion.section initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-8 rounded-[2rem] border border-indigo-400/25 bg-gradient-to-br from-indigo-500/18 via-slate-950/60 to-cyan-400/12 px-6 py-10 shadow-[0_30px_90px_rgba(79,70,229,0.24)] sm:px-10">
        <h2 className="font-display text-3xl text-slate-900 dark:text-white">Conclusion</h2>
        <p className="mt-5 max-w-4xl leading-8 text-slate-800 dark:text-slate-200">
          The project confirms that a focused retail decision support system can help a clothing store owner move from intuition-based
          operation to evidence-based management. By combining financial monitoring, customer segmentation, inventory awareness, and
          marketing recommendation in one application, the proposed model improves both managerial visibility and decision quality.
        </p>
      </motion.section>
    </motion.div>
  );
}
