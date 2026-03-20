import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../api/api';

export default function MainLayout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const [activeOrderCount, setActiveOrderCount] = useState(0);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (user?.role === 'ADMIN') {
            const fetchCount = async () => {
                try {
                    const response = await api.get('/orders/active');
                    setActiveOrderCount(response.data.data.orders.length);
                } catch (err) { }
            };
            fetchCount();
            const interval = setInterval(fetchCount, 15000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getInitials = (str) => str ? str.substring(0, 2).toUpperCase() : 'U';

    const isActive = (path) => location.pathname === path;

    const NavLink = ({ to, children, badge }) => (
        <Link 
            to={to} 
            className={`relative font-medium transition-colors ${isActive(to) ? 'text-primary' : 'text-textSecondary hover:text-primary'}`}
        >
            {children}
            {badge > 0 && (
                <span className="absolute -top-2 -right-4 bg-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm animate-pulse">
                    {badge}
                </span>
            )}
        </Link>
    );

    return (
        <div className="min-h-screen flex flex-col bg-background font-sans w-full overflow-x-hidden">
            <nav className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-textPrimary">
                            <span className="text-primary">kmit</span>Canteen
                        </Link>

                        {/* Navigation Links */}
                        <div className="hidden md:flex gap-8 items-center">
                            {user?.role === 'STUDENT' && (
                                <>
                                    <NavLink to="/menu">Menu</NavLink>
                                    <NavLink to="/favorites">Favorites</NavLink>
                                    <NavLink to="/orders">Orders</NavLink>
                                    <NavLink to="/cart" badge={cartCount}>Cart</NavLink>
                                </>
                            )}

                            {user?.role === 'ADMIN' && (
                                <>
                                    <NavLink to="/menu">Menu</NavLink>
                                    <NavLink to="/admin/queue" badge={activeOrderCount}>Order Queue</NavLink>
                                    <NavLink to="/admin/dashboard">Analytics</NavLink>
                                    <NavLink to="/admin/menu">Manage Menu</NavLink>
                                </>
                            )}
                        </div>

                        {/* User Profile & Actions */}
                        <div className="flex items-center gap-4">
                            {user ? (
                                <div className="flex items-center gap-4">
                                    <div className="hidden sm:flex items-center gap-3 bg-gray-50 py-1.5 px-3 rounded-full border border-gray-100">
                                        <div className="flex flex-col items-end">
                                            <span className="text-xs font-bold text-textPrimary leading-none">{user.name || user.rollNo}</span>
                                            <span className="text-[10px] uppercase font-bold text-primary tracking-wider mt-0.5">
                                                {user.adminCategory ? `ADMIN • ${user.adminCategory}` : user.role}
                                            </span>
                                        </div>
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white text-xs font-bold shadow-sm">
                                            {getInitials(user.name || user.rollNo)}
                                        </div>
                                    </div>
                                    <button 
                                        onClick={handleLogout}
                                        className="text-sm font-semibold text-textSecondary hover:text-error transition-colors"
                                    >
                                        Log Out
                                    </button>
                                </div>
                            ) : (
                                <button 
                                    onClick={() => navigate('/login')}
                                    className="btn-primary py-2 px-5 text-sm"
                                >
                                    Login
                                </button>
                            )}
                            
                            {/* Mobile menu button */}
                            <div className="md:hidden flex items-center ml-2">
                                <button
                                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                    className="p-2 rounded-md text-textSecondary hover:text-primary hover:bg-gray-100 focus:outline-none"
                                >
                                    <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                                        {isMobileMenuOpen ? (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        ) : (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                        )}
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Panel */}
                {isMobileMenuOpen && (
                    <div className="md:hidden border-t border-gray-100 bg-white">
                        <div className="px-2 pt-2 pb-3 space-y-1">
                            {user?.role === 'STUDENT' && (
                                <>
                                    <Link to="/menu" className="block px-3 py-2 rounded-md text-base font-medium text-textPrimary hover:bg-gray-50" onClick={() => setIsMobileMenuOpen(false)}>Menu</Link>
                                    <Link to="/favorites" className="block px-3 py-2 rounded-md text-base font-medium text-textPrimary hover:bg-gray-50" onClick={() => setIsMobileMenuOpen(false)}>Favorites</Link>
                                    <Link to="/orders" className="block px-3 py-2 rounded-md text-base font-medium text-textPrimary hover:bg-gray-50" onClick={() => setIsMobileMenuOpen(false)}>Orders</Link>
                                    <Link to="/cart" className="block px-3 py-2 rounded-md text-base font-medium text-textPrimary hover:bg-gray-50 flex justify-between" onClick={() => setIsMobileMenuOpen(false)}>
                                        Cart {cartCount > 0 && <span className="bg-accent text-white px-2 py-0.5 rounded-full text-xs">{cartCount}</span>}
                                    </Link>
                                </>
                            )}
                            {user?.role === 'ADMIN' && (
                                <>
                                    <Link to="/menu" className="block px-3 py-2 rounded-md text-base font-medium text-textPrimary hover:bg-gray-50" onClick={() => setIsMobileMenuOpen(false)}>Menu</Link>
                                    <Link to="/admin/queue" className="block px-3 py-2 rounded-md text-base font-medium text-textPrimary hover:bg-gray-50 flex justify-between" onClick={() => setIsMobileMenuOpen(false)}>
                                        Order Queue {activeOrderCount > 0 && <span className="bg-accent text-white px-2 py-0.5 rounded-full text-xs">{activeOrderCount}</span>}
                                    </Link>
                                    <Link to="/admin/dashboard" className="block px-3 py-2 rounded-md text-base font-medium text-textPrimary hover:bg-gray-50" onClick={() => setIsMobileMenuOpen(false)}>Analytics</Link>
                                    <Link to="/admin/menu" className="block px-3 py-2 rounded-md text-base font-medium text-textPrimary hover:bg-gray-50" onClick={() => setIsMobileMenuOpen(false)}>Manage Menu</Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>

            <footer className="mt-auto border-t border-gray-200 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
                    <p className="text-sm text-textMuted font-medium">
                        © 2026 kmitCanteen. Built for KMIT students.
                    </p>
                </div>
            </footer>
        </div>
    );
}
