import React, { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import api from '../../api/api';

const COLORS = ['#d4af37', '#ffbf00', '#ffd700', '#b8860b', '#f5f5f5'];

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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

    if (loading) return <div style={{ color: 'var(--text-secondary)', padding: '100px', textAlign: 'center' }}>Analyzing culinary data...</div>;
    if (error) return <div style={{ color: '#ef4444', padding: '100px', textAlign: 'center' }}>{error}</div>;

    return (
        <div>
            <div style={{ marginBottom: '40px' }}>
                <h1 className="display-font" style={{ fontSize: '2.5rem', marginBottom: '16px' }}>
                    {JSON.parse(localStorage.getItem('user') || '{}').adminCategory ? `admin_${JSON.parse(localStorage.getItem('user') || '{}').adminCategory.toLowerCase()} ` : 'Sales '} 
                    <span style={{ color: 'var(--accent-primary)' }}>Analytics</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                    Real-time performance metrics and revenue insights for CanteeniQ.
                </p>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
                    <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>Total Revenue</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--accent-primary)' }}>₹{stats.summary.totalRevenue}</div>
                </div>
                <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
                    <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>Active Orders</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#10b981' }}>{stats.summary.activeOrders}</div>
                </div>
                <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
                    <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>Meals Completed</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'white' }}>{stats.summary.completedOrders}</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '32px' }}>
                {/* Revenue Chart */}
                <div className="glass-card" style={{ padding: '32px' }}>
                    <h3 className="display-font" style={{ fontSize: '1.4rem', marginBottom: '24px' }}>Daily Revenue (Last 7 Days)</h3>
                    <div style={{ width: '100%', height: 350 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.revenueData}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#d4af37" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#d4af37" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" stroke="#6b6b6b" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#6b6b6b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f0f12', border: '1px solid var(--glass-border)', borderRadius: '12px', color: '#fff' }}
                                    itemStyle={{ color: 'var(--accent-primary)' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#d4af37" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Peak Hours Chart */}
                <div className="glass-card" style={{ padding: '32px' }}>
                    <h3 className="display-font" style={{ fontSize: '1.4rem', marginBottom: '24px' }}>Peak Order Hours</h3>
                    <div style={{ width: '100%', height: 350 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.peakHours}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="hour" stroke="#6b6b6b" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis stroke="#6b6b6b" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f0f12', border: '1px solid var(--glass-border)', borderRadius: '12px', color: '#fff' }}
                                    cursor={{ fill: 'rgba(212, 175, 55, 0.05)' }}
                                />
                                <Bar dataKey="orders" fill="#d4af37" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Dishes - Pie Chart */}
                <div className="glass-card" style={{ padding: '32px' }}>
                    <h3 className="display-font" style={{ fontSize: '1.4rem', marginBottom: '24px' }}>Most Popular Dishes</h3>
                    <div style={{ width: '100%', height: 350, display: 'flex', alignItems: 'center' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stats.topDishes}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={110}
                                    paddingAngle={8}
                                    dataKey="quantity"
                                >
                                    {stats.topDishes.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f0f12', border: '1px solid var(--glass-border)', borderRadius: '12px', color: '#fff' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div style={{ paddingLeft: '20px' }}>
                            {stats.topDishes.map((dish, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: COLORS[i % COLORS.length] }}></div>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{dish.name}: <strong>{dish.quantity}</strong></span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div className="badge-glow" style={{ margin: '0 auto 24px', width: '80px', height: '80px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                        🏆
                    </div>
                    <h3 className="display-font" style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '16px' }}>Top Performer</h3>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                        {stats.topDishes[0]?.name || "N/A"}
                    </p>
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '12px' }}>
                        Consistently the favorite among students this week.
                    </p>
                </div>
            </div>
        </div>
    );
}
