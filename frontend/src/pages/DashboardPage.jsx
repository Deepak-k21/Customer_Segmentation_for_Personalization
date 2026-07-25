import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import {
    Users, TrendingUp, DollarSign, AlertCircle, ShoppingBag, PieChart as PieIcon,
    Download, Trash2, LayoutGrid, Sparkles, Plus, Calendar, FileText, ChevronRight, Activity, Bell, LogOut, Package
} from 'lucide-react';
import api, { downloadFile } from '../lib/api';

const COLORS = ['#6366f1', '#a855f7', '#06b6d4', '#f43f5e', '#10b981'];

export default function DashboardPage({ notify, onLogout }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    
    // Forms state
    const [recordForm, setRecordForm] = useState({
        date: new Date().toISOString().split('T')[0], total_sales: 0, expenses: 0, rent: 0, stock: 0, salary: 0, utilities: 0, marketing: 0, other_expenses: 0, notes: '', category_men: 0, category_women: 0, category_kids: 0
    });

    const [customerForm, setCustomerForm] = useState({
        name: '', age: 30, gender: 'Female', purchase_amount: 0, visit_frequency: 1, product_category: 'Women', preferred_channel: 'WhatsApp', discount_sensitivity: 5, last_visit_date: new Date().toISOString().split('T')[0]
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/dashboard-stats');
            setStats(data);
        } catch (error) {
            notify("Error API", error.response?.data?.detail || "Failed to load dashboard data", "error");
            if (error.response?.status === 401) {
                onLogout();
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleAddRecord = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...recordForm,
                product_category_sales: {
                    Men: parseInt(recordForm.category_men),
                    Women: parseInt(recordForm.category_women),
                    Kids: parseInt(recordForm.category_kids),
                }
            };
            await api.post('/add-record', payload);
            notify("Success", "Daily record added.", "success");
            fetchData();
        } catch (error) {
            notify("Error", "Could not add record.", "error");
        }
    };

    const handleAddCustomer = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...customerForm,
                age: parseInt(customerForm.age) || 30,
                purchase_amount: parseFloat(customerForm.purchase_amount) || 0,
                visit_frequency: parseInt(customerForm.visit_frequency) || 1,
                discount_sensitivity: parseInt(customerForm.discount_sensitivity) || 5
            };
            await api.post('/add-customer', payload);
            notify("Success", "Customer profile created and analyzed by AI.", "success");
            fetchData();
        } catch (error) {
            const detail = error.response?.data?.detail;
            const msg = Array.isArray(detail) ? `${detail[0].loc[detail[0].loc.length - 1]}: ${detail[0].msg}` : "Could not add customer.";
            notify("Error", msg, "error");
        }
    };

    const handleDeleteRecord = async (id) => {
        try {
            await api.delete(`/records/${id}`);
            notify("Deleted", "Record removed.", "success");
            fetchData();
        } catch {
            notify("Error", "Failed to delete record.", "error");
        }
    };

    const handleDeleteCustomer = async (id) => {
        try {
            await api.delete(`/customers/${id}`);
            notify("Deleted", "Customer removed.", "success");
            fetchData();
        } catch {
            notify("Error", "Failed to delete customer.", "error");
        }
    };

    if (loading && !stats) {
        return (
            <div className="flex h-[70vh] items-center justify-center">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400"></div>
            </div>
        );
    }

    const tabs = [
        { id: 'overview', label: 'Dashboard', icon: LayoutGrid },
        { id: 'records', label: 'Shop Records', icon: Activity },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'insights', label: 'AI Insights', icon: Sparkles },
        { id: 'reports', label: 'Reports', icon: FileText },
    ];

    return (
        <div className="mx-auto max-w-7xl animate-fade-in">
            {/* Header / Tabs */}
            <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                    <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Retail Control Center</h1>
                    <p className=" mt-1 text-slate-400">Manage finances, CRM, and AI marketing policies.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-300 dark:border-white/ bg-slate-200/30 dark:bg-white/ p-1 backdrop-blur-xl">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                                activeTab === tab.id
                                    ? 'bg-cyan-500/20 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                                    : 'text-slate-400 hover:bg-slate-200/30 dark:bg-white/ hover:text-slate-800 dark:text-slate-200'
                            }`}
                        >
                            <tab.icon className="h-4 w-4" />
                            <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="min-h-[50vh]"
                >
                    {activeTab === 'overview' && (
                        <div className="space-y-8">
                            {/* Alerts Row */}
                            {stats?.alerts?.length > 0 && (
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {stats.alerts.map((alert, idx) => (
                                        <div key={idx} className="glass-panel flex gap-4 rounded-2xl border-rose-500/30 bg-rose-500/5 p-4">
                                            <Bell className="h-6 w-6 shrink-0 text-rose-400" />
                                            <div>
                                                <h4 className="font-bold text-rose-300">{alert.type}</h4>
                                                <p className="text-sm text-slate-700 dark:text-slate-300">{alert.message}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* KPI Widgets */}
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                <KpiCard title="Total Income" value={`$${stats?.overview?.total_income || 0}`} icon={DollarSign} color="text-emerald-400" bg="bg-emerald-400/10" />
                                <KpiCard title="Total Expenses" value={`$${stats?.overview?.total_expenses || 0}`} icon={TrendingUp} color="text-rose-400" bg="bg-rose-400/10" />
                                <KpiCard title="Net Profit" value={`$${stats?.overview?.net_profit || 0}`} icon={Activity} color="text-cyan-400" bg="bg-cyan-400/10" />
                                <KpiCard title="Profit Margin" value={`${stats?.overview?.profit_percentage || 0}%`} icon={PieIcon} color="text-purple-400" bg="bg-purple-400/10" />
                            </div>

                            {/* Inventory & Charts */}
                            <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
                                <div className="glass-panel rounded-[2rem] p-6 lg:p-8">
                                    <h3 className="mb-6 font-display text-xl text-slate-900 dark:text-white">Income vs Expenses Analysis</h3>
                                    <div className="h-[300px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={stats?.charts?.daily_income || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                <defs>
                                                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                                    </linearGradient>
                                                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                                                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                                <XAxis dataKey="date" stroke="#94a3b8" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                                                <YAxis stroke="#94a3b8" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                                                <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
                                                <Legend />
                                                <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" />
                                                <Area type="monotone" dataKey="expenses" stroke="#f43f5e" fillOpacity={1} fill="url(#colorExpense)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="glass-panel space-y-6 rounded-[2rem] p-6">
                                    <h3 className="font-display text-xl text-slate-900 dark:text-white">Inventory Pulse</h3>
                                    <div className="rounded-xl border border-slate-300 dark:border-white/ bg-slate-950/50 p-4">
                                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Most Sold</p>
                                        <p className="mt-1 text-2xl font-bold text-emerald-400">{stats?.inventory_insight?.most_sold_category || 'N/A'}</p>
                                        <p className="mt-2 text-xs leading-relaxed text-slate-400">{stats?.inventory_insight?.stock_recommendation}</p>
                                    </div>
                                    <div className="rounded-xl border border-slate-300 dark:border-white/ bg-slate-950/50 p-4">
                                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Least Sold</p>
                                        <p className="mt-1 text-2xl font-bold text-rose-400">{stats?.inventory_insight?.least_sold_category || 'N/A'}</p>
                                        <p className="mt-2 text-xs leading-relaxed text-slate-400">{stats?.inventory_insight?.promotion_suggestion}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'records' && (
                        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
                            <form onSubmit={handleAddRecord} className="glass-panel space-y-6 rounded-[2rem] p-6 lg:p-8">
                                <h3 className="font-display text-xl text-slate-900 dark:text-white">Add Daily Record</h3>
                                <div className="space-y-4">
                                    <label className="block">
                                        <span className="input-label">Date</span>
                                        <input type="date" required value={recordForm.date} onChange={(e) => setRecordForm({...recordForm, date: e.target.value})} className="input-field" />
                                    </label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <label className="block">
                                            <span className="input-label">Total Sales ($)</span>
                                            <input type="number" step="0.01" required value={recordForm.total_sales} onChange={(e) => setRecordForm({...recordForm, total_sales: e.target.value})} className="input-field" />
                                        </label>
                                        <label className="block">
                                            <span className="input-label">Rent ($)</span>
                                            <input type="number" step="0.01" value={recordForm.rent} onChange={(e) => setRecordForm({...recordForm, rent: e.target.value})} className="input-field" />
                                        </label>
                                        <label className="block">
                                            <span className="input-label">Stock ($)</span>
                                            <input type="number" step="0.01" value={recordForm.stock} onChange={(e) => setRecordForm({...recordForm, stock: e.target.value})} className="input-field" />
                                        </label>
                                        <label className="block">
                                            <span className="input-label">Salary ($)</span>
                                            <input type="number" step="0.01" value={recordForm.salary} onChange={(e) => setRecordForm({...recordForm, salary: e.target.value})} className="input-field" />
                                        </label>
                                    </div>
                                    <div>
                                        <span className="input-label mb-2 block">Category Sales (Units)</span>
                                        <div className="flex gap-2">
                                            <input type="number" placeholder="Men" value={recordForm.category_men} onChange={(e)=>setRecordForm({...recordForm, category_men: e.target.value})} className="input-field" />
                                            <input type="number" placeholder="Women" value={recordForm.category_women} onChange={(e)=>setRecordForm({...recordForm, category_women: e.target.value})} className="input-field" />
                                            <input type="number" placeholder="Kids" value={recordForm.category_kids} onChange={(e)=>setRecordForm({...recordForm, category_kids: e.target.value})} className="input-field" />
                                        </div>
                                    </div>
                                    <button type="submit" className="ripple-button w-full justify-center">Record Financials</button>
                                </div>
                            </form>
                            
                            <div className="glass-panel overflow-hidden rounded-[2rem] p-0">
                                <div className="p-6 pb-2">
                                    <h3 className="font-display text-xl text-slate-900 dark:text-white">Recent Financial Logs</h3>
                                </div>
                                <div className="overflow-x-auto p-6 pt-0">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-slate-300 dark:border-white/ text-xs font-bold uppercase tracking-wider text-slate-500">
                                                <th className="pb-3 text-slate-900 dark:text-white">Date</th>
                                                <th className="pb-3 text-emerald-400">Sales</th>
                                                <th className="pb-3 text-rose-400">Expenses</th>
                                                <th className="pb-3 text-cyan-400">Profit</th>
                                                <th className="pb-3 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-white/">
                                            {stats?.records?.slice().reverse().map((rec) => (
                                                <tr key={rec.id} className="hover:bg-slate-200/30 dark:bg-white/">
                                                    <td className="py-4 text-sm text-slate-700 dark:text-slate-300">{rec.date}</td>
                                                    <td className="py-4 text-sm font-semibold text-emerald-400">${rec.total_sales}</td>
                                                    <td className="py-4 text-sm text-rose-400">${rec.expenses}</td>
                                                    <td className="py-4 text-sm font-bold text-cyan-400">${rec.net_profit}</td>
                                                    <td className="py-4 text-right">
                                                        <button onClick={() => handleDeleteRecord(rec.id)} className="text-slate-500 hover:text-rose-400"><Trash2 className="inline h-4 w-4" /></button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {(!stats?.records || stats.records.length === 0) && (
                                                <tr><td colSpan="5" className="py-8 text-center text-slate-500">No records found</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'customers' && (
                        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
                            <form onSubmit={handleAddCustomer} className="glass-panel space-y-6 rounded-[2rem] p-6 lg:p-8">
                                <h3 className="font-display text-xl text-slate-900 dark:text-white">Register Customer</h3>
                                <div className="space-y-4">
                                    <label className="block">
                                        <span className="input-label">Customer Name</span>
                                        <input type="text" required value={customerForm.name} onChange={(e) => setCustomerForm({...customerForm, name: e.target.value})} className="input-field" placeholder="John Doe" />
                                    </label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <label className="block">
                                            <span className="input-label">Age</span>
                                            <input type="number" required value={customerForm.age} onChange={(e) => setCustomerForm({...customerForm, age: e.target.value})} className="input-field" />
                                        </label>
                                        <label className="block">
                                            <span className="input-label">Gender</span>
                                            <select value={customerForm.gender} onChange={(e) => setCustomerForm({...customerForm, gender: e.target.value})} className="input-field">
                                                <option>Male</option><option>Female</option><option>Other</option>
                                            </select>
                                        </label>
                                        <label className="block">
                                            <span className="input-label">Spend ($)</span>
                                            <input type="number" required value={customerForm.purchase_amount} onChange={(e) => setCustomerForm({...customerForm, purchase_amount: e.target.value})} className="input-field" />
                                        </label>
                                        <label className="block">
                                            <span className="input-label">Visits</span>
                                            <input type="number" required value={customerForm.visit_frequency} onChange={(e) => setCustomerForm({...customerForm, visit_frequency: e.target.value})} className="input-field" />
                                        </label>
                                    </div>
                                    <button type="submit" className="ripple-button w-full justify-center">Generate AI Insight</button>
                                </div>
                            </form>

                            <div className="glass-panel overflow-hidden rounded-[2rem] p-0">
                                <div className="flex items-center justify-between p-6 pb-2">
                                    <h3 className="font-display text-xl text-slate-900 dark:text-white">Customer Database</h3>
                                    <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-400">{stats?.customers?.length || 0} Total</span>
                                </div>
                                <div className="overflow-x-auto p-6 pt-0">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-slate-300 dark:border-white/ text-xs font-bold uppercase tracking-wider text-slate-500">
                                                <th className="pb-3 text-slate-900 dark:text-white">Name / Bio</th>
                                                <th className="pb-3">Value</th>
                                                <th className="pb-3">AI Segment</th>
                                                <th className="pb-3 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-white/">
                                            {stats?.customers?.map((cust) => (
                                                <tr key={cust.id} className="hover:bg-slate-200/30 dark:bg-white/">
                                                    <td className="py-4">
                                                        <p className="font-semibold text-slate-900 dark:text-white">{cust.name}</p>
                                                        <p className="text-xs text-slate-500">{cust.age}y, {cust.gender}</p>
                                                    </td>
                                                    <td className="py-4 text-sm text-slate-700 dark:text-slate-300">
                                                        <span className="font-semibold text-emerald-400">${cust.purchase_amount}</span> <br/>
                                                        <span className="text-xs">{cust.visit_frequency} visits</span>
                                                    </td>
                                                    <td className="py-4">
                                                        <span className="inline-flex rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-1 text-xs font-medium text-indigo-300">
                                                            {cust.customer_type}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 text-right">
                                                        <button onClick={() => handleDeleteCustomer(cust.id)} className="text-slate-500 hover:text-rose-400"><Trash2 className="inline h-4 w-4" /></button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'insights' && (
                        <div className="space-y-8">
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {stats?.marketing_decisions?.map((decision, idx) => (
                                    <Card3D key={idx} className="group glass-panel relative overflow-hidden rounded-[2rem] p-8 text-left">
                                        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-500/10 blur-2xl transition-all group-hover:bg-cyan-500/20" />
                                        <div className="relative z-10">
                                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-semibold text-indigo-300">
                                                <Sparkles className="h-3.5 w-3.5" />
                                                {decision.segment}
                                            </div>
                                            <h4 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">{decision.recommended_offer}</h4>
                                            
                                            <div className="mt-6 space-y-4">
                                                <div>
                                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Channel</p>
                                                    <p className="font-medium text-cyan-300">{decision.marketing_channel}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Retention Strategy</p>
                                                    <p className="text-sm text-slate-700 dark:text-slate-300">{decision.retention_strategy}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Product Push</p>
                                                    <p className="text-sm text-emerald-300">{decision.product_recommendation}</p>
                                                </div>
                                            </div>
                                            
                                            <div className="mt-8 border-t border-slate-300 dark:border-white/ pt-4">
                                                <p className="text-xs text-slate-400">Target Audience: <span className="font-bold text-slate-900 dark:text-white">{decision.audience_size} Customers</span></p>
                                            </div>
                                        </div>
                                    </Card3D>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'reports' && (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            <ReportCard 
                                title="Monthly Report" 
                                desc="Comprehensive aggregated overview of monthly income, expenses, and profit scaling."
                                onClick={() => downloadFile('/reports/monthly?format=csv', 'monthly-report.csv')} 
                            />
                            <ReportCard 
                                title="Customer Report" 
                                desc="Export all user analytics including AI segment allocations and recommended marketing channels."
                                onClick={() => downloadFile('/reports/customers', 'customer-report.csv')} 
                            />
                            <ReportCard 
                                title="Business PDF Summary" 
                                desc="High-level business metric overview in a presentation-ready PDF document."
                                onClick={() => downloadFile('/reports/business-summary', 'business-summary.pdf')} 
                                isPdf
                            />
                        </div>
                    )}

                </motion.div>
            </AnimatePresence>
        </div>
    );
}

function KpiCard({ title, value, icon: Icon, color, bg }) {
    return (
        <div className="glass-panel flex w-full items-center gap-4 rounded-2xl p-5 hover:border-slate-300 dark:border-white/ hover:bg-slate-900/40">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${bg} ${color}`}>
                <Icon className="h-6 w-6" />
            </div>
            <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
                <p className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
            </div>
        </div>
    );
}

function ReportCard({ title, desc, onClick, isPdf = false }) {
    return (
        <div className="glass-panel flex flex-col justify-between rounded-[2rem] p-8 text-left transition-all hover:-translate-y-1 hover:border-slate-300 dark:border-white/ hover:shadow-2xl">
            <div>
                <div className="mb-4 inline-flex rounded-xl bg-cyan-400/10 p-3 text-cyan-400">
                    <Download className="h-6 w-6" />
                </div>
                <h3 className="mb-2 font-display text-xl text-slate-900 dark:text-white">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{desc}</p>
            </div>
            <button 
                onClick={onClick} 
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white hover:text-cyan-400"
            >
                Download {isPdf ? 'PDF' : 'CSV'} <ChevronRight className="h-4 w-4" />
            </button>
        </div>
    );
}

// Subtle 3D tilt effect constraint for cards
function Card3D({ children, className }) {
    return (
        <motion.div 
            whileHover={{ scale: 1.02, rotateY: 2, rotateX: -2 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
