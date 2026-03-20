import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/api';

export default function Signup() {
    const [formData, setFormData] = useState({ name: '', rollNo: '', password: '', confirmPassword: '' });
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();
    const { login } = useAuth();
    const toast = useToast();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setIsLoading(true);

        try {
            const response = await api.post('/auth/register', {
                name: formData.name,
                rollNo: formData.rollNo,
                password: formData.password,
                role: 'STUDENT'
            });

            const { token, user } = response.data.data;
            login({ ...user, token });
            toast.success('Registration successful! Welcome aboard.');
            navigate('/menu');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Form Side */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background order-2 lg:order-1">
                <div className="w-full max-w-md bg-white p-8 rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                    <div className="text-center mb-8">
                        <div className="inline-flex lg:hidden items-center gap-2 text-2xl font-extrabold tracking-tight text-textPrimary mb-6">
                            <span className="text-primary">kmit</span>Canteen
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900">Create Account</h3>
                        <p className="text-gray-500 mt-2 text-sm">Join the kmitCanteen community</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="relative">
                            <input 
                                type="text" id="name" name="name"
                                value={formData.name} onChange={handleChange}
                                className="block px-4 pb-2.5 pt-6 w-full text-sm text-gray-900 bg-gray-50 rounded-xl border border-gray-200 appearance-none focus:outline-none focus:ring-0 focus:border-primary focus:bg-white peer pl-11 transition-all" 
                                placeholder=" " required 
                            />
                            <label htmlFor="name" className="absolute text-sm text-gray-500 duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-11 peer-focus:text-primary peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-4 peer-focus:scale-75 peer-focus:-translate-y-3 cursor-text">
                                Full Name
                            </label>
                            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 peer-focus:text-primary transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </div>
                        </div>

                        <div className="relative">
                            <input 
                                type="text" id="rollNo" name="rollNo"
                                value={formData.rollNo} onChange={handleChange}
                                className="block px-4 pb-2.5 pt-6 w-full text-sm text-gray-900 bg-gray-50 rounded-xl border border-gray-200 appearance-none focus:outline-none focus:ring-0 focus:border-primary focus:bg-white peer pl-11 transition-all" 
                                placeholder=" " required 
                            />
                            <label htmlFor="rollNo" className="absolute text-sm text-gray-500 duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-11 peer-focus:text-primary peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-4 peer-focus:scale-75 peer-focus:-translate-y-3 cursor-text">
                                Roll Number (e.g. 21BCE001)
                            </label>
                            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 peer-focus:text-primary transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"></path></svg>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="relative flex-1">
                                <input 
                                    type="password" id="password" name="password"
                                    value={formData.password} onChange={handleChange}
                                    className="block px-4 pb-2.5 pt-6 w-full text-sm text-gray-900 bg-gray-50 rounded-xl border border-gray-200 appearance-none focus:outline-none focus:ring-0 focus:border-primary focus:bg-white peer pl-11 transition-all" 
                                    placeholder=" " required 
                                />
                                <label htmlFor="password" className="absolute text-sm text-gray-500 duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-11 peer-focus:text-primary peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-4 peer-focus:scale-75 peer-focus:-translate-y-3 cursor-text">
                                    Password
                                </label>
                                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 peer-focus:text-primary transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                                </div>
                            </div>
                            <div className="relative flex-1">
                                <input 
                                    type="password" id="confirmPassword" name="confirmPassword"
                                    value={formData.confirmPassword} onChange={handleChange}
                                    className="block px-4 pb-2.5 pt-6 w-full text-sm text-gray-900 bg-gray-50 rounded-xl border border-gray-200 appearance-none focus:outline-none focus:ring-0 focus:border-primary focus:bg-white peer pl-3 transition-all" 
                                    placeholder=" " required 
                                />
                                <label htmlFor="confirmPassword" className="absolute text-sm text-gray-500 duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-3 peer-focus:text-primary peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-4 peer-focus:scale-75 peer-focus:-translate-y-3 cursor-text">
                                    Confirm
                                </label>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-primary to-[#8b5cf6] text-white py-3.5 rounded-xl font-bold text-sm uppercase tracking-wide shadow-float hover:-translate-y-0.5 hover:shadow-lg transition-all active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
                        >
                            {isLoading ? 'Processing...' : 'Create Account'}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-primary hover:text-primaryDark transition-colors">
                            Sign In here
                        </Link>
                    </p>
                </div>
            </div>

            {/* Right Graphic Side */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-tr from-[#6C63FF] via-[#8b5cf6] to-[#A78BFA] text-white p-12 flex-col justify-center relative overflow-hidden order-1 lg:order-2">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl mix-blend-overlay"></div>
                <div className="relative z-10 max-w-lg mx-auto text-center">
                    <h2 className="text-5xl font-black mb-6 leading-tight">Fast. Fresh.<br/>Forward.</h2>
                    <p className="text-xl text-white/90">Sign up in seconds and gain instant access to exclusive culinary options across the entire KMIT campus network.</p>
                </div>
            </div>
        </div>
    );
}
