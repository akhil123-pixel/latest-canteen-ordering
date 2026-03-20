import React, { useState, useEffect } from 'react';
import { 
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
    Tooltip, ResponsiveContainer, Cell, PieChart, Pie 
} from 'recharts';
import api from '../../api/api';

const COLORS = ['#6C63FF', '#8b5cf6', '#A78BFA', '#c4b5fd', '#FF6584'];

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const adminIdentity = user.adminCategory ? `${user.adminCategory} Station` : 'Kitchen Overview';

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/orders/stats');
                setStats(response.data.data);
            } catch (err) {
                setError('Failed to load analytics data.');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto py-20 text-center text-textSecondary animate-pulse font-medium">
                Fetching culinary metrics...
            </div>
        );
    }
    
    if (error) {
        return <div className="max-w-7xl mx-auto py-20 text-center text-error font-bold">{error}</div>;
    }

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-3 rounded-lg shadow-float border border-gray-100 text-sm">
                    <p className="font-bold text-textPrimary mb-1">{label || payload[0].name}</p>
                    <p className="text-primary font-bold">
                        {payload[0].dataKey === 'revenue' ? '₹' : ''}
                        {payload[0].value}
                        {payload[0].dataKey !== 'revenue' && payload[0].dataKey !== 'orders' ? ' orders' : ''}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="max-w-7xl mx-auto pb-12">
            <div className="mb-8">
                <h1 className="text-3xl font-black text-textPrimary tracking-tight mb-2">
                    📊 Analytics for <span className="text-primary">{adminIdentity}</span>
                </h1>
                <p className="text-textSecondary font-medium">Real-time performance metrics and revenue insights for kmitCanteen.</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                <div className="bg-white p-5 rounded-2xl shadow-sm border-t-4 border-t-primary flex flex-col justify-center transition-transform hover:-translate-y-1 duration-300">
                    <h3 className="text-xs font-bold text-textMuted uppercase tracking-widest mb-2 flex items-center gap-2">
                        <span className="p-1.5 bg-primary/10 rounded-md text-primary">💰</span> Total Revenue
                    </h3>
                    <div className="text-3xl font-black text-textPrimary">₹{stats.summary.totalRevenue.toLocaleString()}</div>
                </div>
                
                <div className="bg-white p-5 rounded-2xl shadow-sm border-t-4 border-t-warning flex flex-col justify-center transition-transform hover:-translate-y-1 duration-300">
                    <h3 className="text-xs font-bold text-textMuted uppercase tracking-widest mb-2 flex items-center gap-2">
                        <span className="p-1.5 bg-warning/10 rounded-md text-warning">⏳</span> Active Orders
                    </h3>
                    <div className="text-3xl font-black text-textPrimary">{stats.summary.activeOrders}</div>
                </div>
                
                <div className="bg-white p-5 rounded-2xl shadow-sm border-t-4 border-t-success flex flex-col justify-center transition-transform hover:-translate-y-1 duration-300">
                    <h3 className="text-xs font-bold text-textMuted uppercase tracking-widest mb-2 flex items-center gap-2">
                        <span className="p-1.5 bg-success/10 rounded-md text-success">✅</span> Meals Completed
                    </h3>
                    <div className="text-3xl font-black text-textPrimary">{stats.summary.completedOrders}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Revenue Chart */}
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-textPrimary mb-6 flex items-center justify-between">
                        Daily Revenue <span className="text-xs font-bold bg-gray-100 text-gray-500 px-2 py-1 rounded">Last 7 Days</span>
                    </h3>
                    <div className="w-full h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6C63FF" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} dx={-10} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="revenue" stroke="#6C63FF" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Peak Hours Chart */}
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-textPrimary mb-6">Peak Order Hours</h3>
                    <div className="w-full h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.peakHours} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                                <XAxis dataKey="hour" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} dx={-10} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F3F4F6', opacity: 0.4 }} />
                                <Bar dataKey="orders" fill="#6C63FF" radius={[6, 6, 0, 0]} maxBarSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Dishes - Pie Chart */}
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-8">
                    <div className="w-full md:w-1/2">
                        <h3 className="text-lg font-bold text-textPrimary mb-2">Most Popular Dishes</h3>
                        <p className="text-sm text-textSecondary mb-6">Distribution of top items sold.</p>
                        <div className="w-full h-[220px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stats.topDishes}
                                        cx="50%" cy="50%"
                                        innerRadius={60} outerRadius={90}
                                        paddingAngle={5}
                                        dataKey="quantity"
                                        stroke="none"
                                    >
                                        {stats.topDishes.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    
                    <div className="w-full md:w-1/2 flex flex-col justify-center">
                        <div className="space-y-3">
                            {stats.topDishes.map((dish, i) => (
                                <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full shadow-sm" style={{ background: COLORS[i % COLORS.length] }}></div>
                                        <span className="font-bold text-sm text-textPrimary truncate max-w-[120px] sm:max-w-[150px]">{dish.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">{dish.quantity} sold</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {stats.topDishes.length === 0 && (
                            <div className="text-sm text-gray-400 font-medium text-center">No sales data yet.</div>
                        )}
                    </div>
                </div>

                {/* Top Performer Showcase */}
                <div className="bg-gradient-to-br from-primary to-[#8b5cf6] p-8 rounded-2xl shadow-float text-white flex flex-col justify-center items-center text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
                    
                    <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-4xl mb-6 shadow-inner border border-white/30">
                        🏆
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-primary-100 mb-2">Top Performer</h3>
                    <h2 className="text-3xl font-black mb-4 leading-tight">
                        {stats.topDishes[0]?.name || "N/A"}
                    </h2>
                    <p className="text-white/80 font-medium max-w-sm">
                        Consistently the favorite among students this week. Keep stock levels high for this item!
                    </p>
                </div>
            </div>
        </div>
    );
}
