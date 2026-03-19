import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../api/api';

export default function MainLayout({ children }) {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const [activeOrderCount, setActiveOrderCount] = React.useState(0);

    React.useEffect(() => {
        if (user?.role === 'ADMIN') {
            const fetchCount = async () => {
                try {
                    const response = await api.get('/orders/active');
                    setActiveOrderCount(response.data.data.orders.length);
                } catch (err) {
                    console.error('Failed to fetch active order count', err);
                }
            };
            fetchCount();
            const interval = setInterval(fetchCount, 15000); // 15s poll
            return () => clearInterval(interval);
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Navbar */}
            <nav className="glass" style={{
                position: 'sticky',
                top: 0,
                zIndex: 1000,
                padding: '16px 0',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                borderRadius: 0
            }}>
                <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Link to="/" className="display-font" style={{
                        fontSize: '1.5rem',
                        textDecoration: 'none',
                        color: 'var(--text-primary)',
                        background: 'linear-gradient(to right, #ffffff, #d4af37)',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontWeight: 800
                    }}>
                        CanteeniQ
                    </Link>

                    <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
                        {user?.role === 'STUDENT' && (
                            <>
                                <Link to="/menu" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Menu</Link>
                                <Link to="/favorites" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Favorites</Link>
                                <Link to="/orders" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Orders</Link>

                                <Link to="/cart" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, position: 'relative' }}>
                                    Cart
                                    {cartCount > 0 && (
                                        <span style={{
                                            position: 'absolute',
                                            top: '-8px',
                                            right: '-16px',
                                            background: 'var(--accent-primary)',
                                            color: 'white',
                                            fontSize: '0.7rem',
                                            fontWeight: 700,
                                            padding: '2px 6px',
                                            borderRadius: '10px',
                                            boxShadow: '0 0 10px var(--accent-glow)'
                                        }}>
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>
                            </>
                        )}

                        {user?.role === 'ADMIN' && (
                            <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
                                <Link to="/menu" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Menu</Link>
                                <Link to="/admin/queue" style={{ color: 'var(--accent-secondary)', textDecoration: 'none', fontWeight: 600, position: 'relative' }}>
                                    Order Queue
                                    {activeOrderCount > 0 && (
                                        <span style={{
                                            position: 'absolute',
                                            top: '-8px',
                                            right: '-16px',
                                            background: '#ef4444',
                                            color: 'white',
                                            fontSize: '0.7rem',
                                            fontWeight: 700,
                                            padding: '2px 6px',
                                            borderRadius: '10px',
                                            boxShadow: '0 0 10px rgba(239, 68, 68, 0.4)'
                                        }}>
                                            {activeOrderCount}
                                        </span>
                                    )}
                                </Link>
                                <Link to="/admin/dashboard" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600 }}>Analytics</Link>
                                <Link to="/admin/menu" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600 }}>Manage Menu</Link>
                            </div>
                        )}

                        <div style={{ width: '1px', height: '24px', background: 'var(--glass-border)' }}></div>

                        {user && user.role === 'STUDENT' && (
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: 'rgba(212, 175, 55, 0.05)',
                                padding: '6px 14px',
                                borderRadius: '12px',
                                border: '1px solid rgba(212, 175, 55, 0.2)'
                            }}>
                                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>ROLL NO:</span>
                                <span style={{ color: 'var(--accent-primary)', fontSize: '0.9rem', fontWeight: 700 }}>{user.rollNo}</span>
                            </div>
                        )}

                        {user ? (
                            <button
                                onClick={handleLogout}
                                className="glass"
                                style={{
                                    padding: '8px 20px',
                                    borderRadius: '10px',
                                    color: 'white',
                                    background: 'var(--glass-bg)',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    fontSize: '0.9rem'
                                }}
                            >
                                Log Out
                            </button>
                        ) : (
                            <button
                                onClick={() => navigate('/login')}
                                className="btn-primary"
                                style={{ padding: '8px 20px', width: 'auto' }}
                            >
                                Login
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            <main style={{ flex: 1, padding: '40px 0' }}>
                <div className="container">
                    {children}
                </div>
            </main>

            {/* Footer */}
            <footer style={{ padding: '40px 0', borderTop: '1px solid var(--glass-border)', marginTop: 'auto' }}>
                <div className="container" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    © 2026 CanteeniQ. All rights reserved. Built for a premium dining experience.
                </div>
            </footer>
        </div>
    );
}
