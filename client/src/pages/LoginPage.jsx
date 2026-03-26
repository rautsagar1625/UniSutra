import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { GradCapIcon } from '../components/Icons';

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError('');
        try {
            const { data } = await api.post('/auth/login', form);
            login(data.token, data.user);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password.');
        } finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left branding panel */}
            <div className="hidden lg:flex w-[45%] bg-blue-600 flex-col justify-between p-12">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                        <GradCapIcon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-white font-bold text-xl">UniSutra</span>
                </div>
                <div>
                    <h2 className="text-4xl font-bold text-white leading-tight mb-4">
                        Manage your college,<br />smarter and faster.
                    </h2>
                    <p className="text-blue-200 text-lg leading-relaxed">
                        Attendance, fees, timetables, and AI face recognition — all in one platform.
                    </p>
                </div>
                <div className="flex gap-10 text-blue-200 text-sm">
                    <div><p className="text-3xl font-bold text-white mb-1">3</p><p>User Roles</p></div>
                    <div><p className="text-3xl font-bold text-white mb-1">AI</p><p>Face Recognition</p></div>
                    <div><p className="text-3xl font-bold text-white mb-1">100%</p><p>Web Based</p></div>
                </div>
            </div>

            {/* Right form panel */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <div className="flex items-center gap-2 mb-8 lg:hidden">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <GradCapIcon className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-gray-900 text-lg">UniSutra</span>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                        <div className="mb-8">
                            <h1 className="text-2xl font-bold text-gray-900">Sign in</h1>
                            <p className="text-gray-500 text-sm mt-1">Enter your credentials to continue</p>
                        </div>

                        {error && (
                            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-100 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                                <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" className="input-field" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                                <input type="password" name="password" value={form.password} onChange={handleChange} required placeholder="Enter your password" className="input-field" />
                            </div>
                            <button id="login-btn" type="submit" disabled={loading} className="btn-primary w-full justify-center">
                                {loading ? 'Signing in...' : 'Sign In'}
                            </button>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-6">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-blue-600 font-semibold hover:underline">Register here</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
