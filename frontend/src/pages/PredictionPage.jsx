import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Brain, User, DollarSign, ShoppingBag, Sparkles, Send, CheckCircle, ChevronRight, Share2 } from 'lucide-react';

const PredictionPage = () => {
    const [formData, setFormData] = useState({
        age: 30,
        gender: 'Male',
        annual_income: 60,
        spending_score: 50,
        location: 'New York, USA'
    });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [campaignStatus, setCampaignStatus] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setCampaignStatus(false);
        setLoading(true);
        setResult(null);
        try {
            const response = await axios.post('http://localhost:8001/predict', formData);
            // Simulate animation delay
            setTimeout(() => {
                setResult(response.data);
                setLoading(false);
                // Trigger an alert to inform user it's synced if they want to check admin
                console.log("Prediction synced to database.");
            }, 1000);
        } catch (error) {
            console.error("Error predicting:", error);
            alert("Failed to connect to backend. Make sure FastAPI is running.");
            setLoading(false);
        }
    };

    const handleExecuteCampaign = async () => {
        setCampaignStatus(true);
        try {
            const payload = {
                customer_id: null,
                age: formData.age,
                gender: formData.gender,
                annual_income: formData.annual_income,
                spending_score: formData.spending_score,
                location: formData.location,
                segment_name: result.segment_name
            };
            const response = await axios.post('http://localhost:8001/execute-campaign', payload);
            alert(`Mock CRM Integration:\n${response.data.message}\n` +
                (response.data.mock_conversion ? `\nSimulated Outcome: Customer CONVERTED! Generated $${response.data.mock_revenue}` : `\nSimulated Outcome: Customer did not convert.`));
            setTimeout(() => setCampaignStatus(false), 3000);
        } catch (error) {
            console.error("Execute campaign error", error);
            setCampaignStatus(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: (name === 'gender' || name === 'location') ? value : Number(value)
        }));
    };

    const cardVariants = {
        hidden: { opacity: 0, scale: 0.95, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0 }
    };

    return (
        <div className="max-w-6xl mx-auto px-6 py-12">
            <div className="text-center mb-16">
                <motion.h2
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl font-bold mb-4 dark:text-white"
                >
                    Customer Classification <span className="text-primary-light">Engine</span>
                </motion.h2>
                <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                    Input customer demographic and behavioral data to generate real-time segmentation and strategic marketing recommendations.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                {/* Prediction Form */}
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card p-8"
                >
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold flex items-center gap-2 dark:text-slate-300">
                                    <User size={16} className="text-primary-light" /> Age
                                </label>
                                <input
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                    className="w-full bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-primary-light rounded-xl px-4 py-3 outline-none transition-all dark:text-white"
                                    placeholder="e.g., 30"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold flex items-center gap-2 dark:text-slate-300">
                                    <Sparkles size={16} className="text-secondary-light" /> Gender
                                </label>
                                <select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    className="w-full bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-primary-light rounded-xl px-4 py-3 outline-none transition-all dark:text-white appearance-none"
                                >
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            </div>
                            <div className="space-y-2 col-span-2">
                                <label className="text-sm font-semibold flex items-center gap-2 dark:text-slate-300">
                                    <Sparkles size={16} className="text-accent-light" /> Location (City, Country)
                                </label>
                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    className="w-full bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-primary-light rounded-xl px-4 py-3 outline-none transition-all dark:text-white"
                                    placeholder="e.g., New York, USA"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold flex items-center gap-2 dark:text-slate-300 justify-between">
                                <div className="flex items-center gap-2">
                                    <DollarSign size={16} className="text-green-500" /> Annual Income ($k)
                                </div>
                                <span className="text-primary-light font-bold">${formData.annual_income}k</span>
                            </label>
                            <input
                                type="range"
                                name="annual_income"
                                min="1" max="150"
                                value={formData.annual_income}
                                onChange={handleChange}
                                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-light"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold flex items-center gap-2 dark:text-slate-300 justify-between">
                                <div className="flex items-center gap-2">
                                    <ShoppingBag size={16} className="text-rose-500" /> Spending Score (1-100)
                                </div>
                                <span className="text-rose-500 font-bold">{formData.spending_score}</span>
                            </label>
                            <input
                                type="range"
                                name="spending_score"
                                min="1" max="100"
                                value={formData.spending_score}
                                onChange={handleChange}
                                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-rose-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full btn-primary flex items-center justify-center gap-2 mt-8 py-4 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-slate-300 dark:border-white/ border-t-white rounded-full animate-spin"></div>
                                    Analyzing Consumer Profile...
                                </>
                            ) : (
                                <>
                                    <Send size={18} /> Run Prediction Model
                                </>
                            )}
                        </button>
                    </form>
                </motion.div>

                {/* Results Section */}
                <div className="relative min-h-[500px]">
                    <AnimatePresence mode="wait">
                        {!result && !loading && (
                            <motion.div
                                key="idle"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="h-full flex flex-col items-center justify-center text-center p-8 bg-slate-500/5 rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-800"
                            >
                                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                                    <Brain size={40} className="text-slate-400" />
                                </div>
                                <h3 className="text-xl font-bold mb-2 dark:text-white">Ready for Analysis</h3>
                                <p className="text-slate-500">Submit the form to generate AI-driven customer insights.</p>
                            </motion.div>
                        )}

                        {loading && (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="h-full flex flex-col items-center justify-center text-center p-8"
                            >
                                <div className="relative">
                                    <div className="w-24 h-24 border-4 border-primary-light/20 border-t-primary-light rounded-full animate-spin"></div>
                                    <Brain size={32} className="absolute inset-0 m-auto text-primary-light animate-pulse" />
                                </div>
                                <p className="mt-8 text-lg font-medium text-primary-light animate-pulse">Processing K-Means Algorithm...</p>
                            </motion.div>
                        )}

                        {result && (
                            <motion.div
                                key="result"
                                variants={cardVariants}
                                initial="hidden"
                                animate="visible"
                                className="space-y-6"
                            >
                                {/* Result Card */}
                                <div className="glass-card p-8 border-l-8 border-l-primary-light">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <span className="text-xs font-bold uppercase tracking-widest text-primary-light">Segmentation Result</span>
                                            <h3 className="text-3xl font-extrabold mt-1 dark:text-white">{result.segment_name}</h3>
                                        </div>
                                        <div className="w-12 h-12 bg-primary-light/10 rounded-full flex items-center justify-center">
                                            <CheckCircle className="text-primary-light" />
                                        </div>
                                    </div>

                                    <div className="space-y-4 mb-8">
                                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                                            <p className="text-sm font-bold text-slate-500 mb-1 uppercase tracking-tight text-[10px]">Behavioral Insight</p>
                                            <p className="text-slate-700 dark:text-slate-300">{result.insight}</p>
                                        </div>
                                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                                            <p className="text-sm font-bold text-slate-500 mb-1 uppercase tracking-tight text-[10px]">Recommended Strategy</p>
                                            <p className="text-slate-700 dark:text-slate-300">{result.strategy}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Strategy Card */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="glass-card p-8 bg-gradient-to-br from-primary-light/5 to-secondary-light/5 overflow-hidden relative"
                                >
                                    <div className="absolute top-[-20px] right-[-20px] w-40 h-40 bg-primary-light/10 blur-3xl rounded-full"></div>

                                    <h4 className="text-lg font-bold mb-6 flex items-center gap-2 dark:text-white">
                                        <Send size={18} className="text-primary-light" /> Marketing Strategy Card
                                    </h4>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-slate-200/30 dark:bg-white/ dark:bg-slate-900/50 rounded-xl border border-slate-300 dark:border-white/">
                                            <p className="text-[10px] font-bold text-slate-500 uppercase">Discount Rec.</p>
                                            <p className="text-xl font-bold text-rose-500">{result.marketing_strategy.discount_pct}</p>
                                        </div>
                                        <div className="p-4 bg-slate-200/30 dark:bg-white/ dark:bg-slate-900/50 rounded-xl border border-slate-300 dark:border-white/">
                                            <p className="text-[10px] font-bold text-slate-500 uppercase">Channel</p>
                                            <p className="text-xl font-bold text-primary-light">{result.marketing_strategy.campaign_channel}</p>
                                        </div>
                                    </div>

                                    <div className="mt-6 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                                                <Share2 size={14} className="text-green-500" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-500 font-bold uppercase">Personalized Offer</p>
                                                <p className="text-sm dark:text-slate-300">{result.marketing_strategy.personalized_offer}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-amber-500/10 rounded-lg flex items-center justify-center">
                                                <Sparkles size={14} className="text-amber-500" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-500 font-bold uppercase">Upsell Pick</p>
                                                <p className="text-sm dark:text-slate-300">{result.marketing_strategy.upsell_recommendation}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleExecuteCampaign}
                                        disabled={campaignStatus}
                                        className={`w-full mt-8 py-3 rounded-xl border transition-all text-sm flex items-center justify-center gap-2 font-bold ${campaignStatus
                                            ? 'bg-green-500 text-slate-900 dark:text-white border-green-500 cursor-not-allowed'
                                            : 'border-primary-light/30 text-primary-light hover:bg-primary-light hover:text-slate-900 dark:text-white'
                                            }`}
                                    >
                                        {campaignStatus ? (
                                            <>
                                                <CheckCircle size={16} /> Campaign Launched Successfully!
                                            </>
                                        ) : (
                                            <>
                                                Execute Campaign <ChevronRight size={16} />
                                            </>
                                        )}
                                    </button>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default PredictionPage;
