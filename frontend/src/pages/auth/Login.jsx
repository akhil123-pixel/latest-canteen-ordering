import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/api';

export default function Login() {
    const [loginMode, setLoginMode] = useState('student');
    const [rollNo, setRollNo] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();
    const { login } = useAuth();
    const toast = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await api.post('/auth/login', { rollNo, password });
            const { token, user } = response.data.data;

            login({ ...user, token });
            toast.success(`Welcome back, ${user.name || user.rollNo}!`);

            if (user.role === 'ADMIN') {
                navigate('/admin/queue');
            } else {
                navigate('/menu');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Graphic Side - Hidden on Mobile */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#6C63FF] to-[#A78BFA] text-white p-12 flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -ml-10 -mb-10"></div>
                
                <div className="relative z-10">
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">kmitCanteen</h1>
                    <p className="text-primary-100 font-medium tracking-wide border-l-2 border-white/30 pl-3">Premium Campus Dining</p>
                </div>
                
                <div className="relative z-10">
                    <h2 className="text-6xl font-black mb-4 leading-tight">Order smart.<br/>Eat fresh.</h2>
                    <p className="text-xl text-white/80 max-w-md">Skip the long queues. Pre-order your favorite campus meals instantly with our unified culinary network.</p>
                </div>
                
                <div className="relative z-10 flex gap-4 text-sm font-medium text-white/60">
                    <span>© 2026 kmitCanteen</span>
                    <span>•</span>
                    <span>KMIT Campus</span>
                </div>
            </div>

            {/* Right Form Side */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
                <div className="w-full max-w-md bg-white p-8 rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                    <div className="text-center mb-8">
                        <div className="inline-flex lg:hidden items-center gap-2 text-2xl font-extrabold tracking-tight text-textPrimary mb-6">
                            <span className="text-primary">kmit</span>Canteen
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900">Welcome Back</h3>
                        <p className="text-gray-500 mt-2 text-sm">Please enter your details to sign in.</p>
                    </div>

                    <div className="flex bg-gray-50 p-1.5 rounded-xl mb-8 border border-gray-100">
                        <button 
                            type="button" 
                            onClick={() => setLoginMode('student')} 
                            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${loginMode === 'student' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Student
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setLoginMode('admin')} 
                            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${loginMode === 'admin' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Kitchen Admin
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="relative">
                            <input 
                                type="text" 
                                id="rollNo"
                                value={rollNo}
                                onChange={(e) => setRollNo(e.target.value)}
                                className="block px-4 pb-2.5 pt-6 w-full text-sm text-gray-900 bg-gray-50 rounded-xl border border-gray-200 appearance-none focus:outline-none focus:ring-0 focus:border-primary focus:bg-white peer pl-11 transition-all" 
                                placeholder=" " 
                                required 
                            />
                            <label htmlFor="rollNo" className="absolute text-sm text-gray-500 duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-11 peer-focus:text-primary peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-4 peer-focus:scale-75 peer-focus:-translate-y-3 cursor-text">
                                {loginMode === 'admin' ? 'Admin ID (e.g. ADMIN_SNACKS)' : 'Roll Number (e.g. 21BCE001)'}
                            </label>
                            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 peer-focus:text-primary transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                            </div>
                        </div>

                        <div className="relative">
                            <input 
                                type="password" 
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block px-4 pb-2.5 pt-6 w-full text-sm text-gray-900 bg-gray-50 rounded-xl border border-gray-200 appearance-none focus:outline-none focus:ring-0 focus:border-primary focus:bg-white peer pl-11 transition-all" 
                                placeholder=" " 
                                required 
                            />
                            <label htmlFor="password" className="absolute text-sm text-gray-500 duration-300 transform -translate-y-3 scale-75 top-4 z-10 origin-[0] left-11 peer-focus:text-primary peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-4 peer-focus:scale-75 peer-focus:-translate-y-3 cursor-text">
                                Password
                            </label>
                            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 peer-focus:text-primary transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-primary to-[#8b5cf6] text-white py-3.5 rounded-xl font-bold text-sm uppercase tracking-wide shadow-float hover:-translate-y-0.5 hover:shadow-lg transition-all active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                        >
                            {isLoading ? 'Authenticating...' : 'Sign In'}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-gray-600">
                        New to kmitCanteen?{' '}
                        <Link to="/signup" className="font-semibold text-primary hover:text-primaryDark transition-colors">
                            Create an account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
