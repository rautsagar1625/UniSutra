import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Link, useNavigate } from 'react-router-dom';
import AppLayout from '../components/Layout/AppLayout';
import { UsersIcon, BookIcon, ChartIcon, GradCapIcon, BuildingIcon } from '../components/Icons';

const DashboardPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user && user.role !== 'admin') {
            if (user.role === 'faculty') navigate('/faculty', { replace: true });
            else if (user.role === 'student') navigate('/student', { replace: true });
        }
    }, [user, navigate]);

    const [stats, setStats]               = useState({ students: 0, faculty: 0, courses: 0, departments: 0, attendanceToday: 0 });
    const [weeklyData, setWeeklyData]     = useState([]);
    const [recentStudents, setRecentStudents] = useState([]);
    const [loading, setLoading]           = useState(true);
    const [error, setError]               = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, weeklyRes, studentsRes] = await Promise.all([
                    api.get('/dashboard/stats'),
                    api.get('/dashboard/weekly-attendance'),
                    api.get('/auth/users?role=student'),
                ]);
                setStats(statsRes.data.data);
                setWeeklyData(weeklyRes.data.data || []);
                const sorted = (studentsRes.data.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                setRecentStudents(sorted.slice(0, 5));
            } catch {
                setError('Failed to load dashboard data.');
            } finally { setLoading(false); }
        };
        fetchData();
    }, []);

    if (loading) return (
        <AppLayout title="Admin Dashboard">
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        </AppLayout>
    );

    if (error) return (
        <AppLayout title="Admin Dashboard">
            <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-xl text-sm">{error}</div>
        </AppLayout>
    );

    const maxPresent = Math.max(...weeklyData.map(d => d.present), 1);

    const statCards = [
        { label: 'Total Students',   value: stats.students,        icon: GradCapIcon, color: 'bg-blue-50 text-blue-600' },
        { label: 'Total Faculty',    value: stats.faculty,         icon: UsersIcon,   color: 'bg-purple-50 text-purple-600' },
        { label: 'Total Courses',    value: stats.courses,         icon: BookIcon,    color: 'bg-indigo-50 text-indigo-600' },
        { label: 'Present Today',    value: stats.attendanceToday, icon: ChartIcon,   color: 'bg-emerald-50 text-emerald-600' },
    ];

    return (
        <AppLayout title="Admin Dashboard">
            <div className="space-y-6">
                {/* Stat cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {statCards.map(({ label, value, icon: Icon, color }) => (
                        <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                                <Icon className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{value}</p>
                                <p className="text-xs font-medium text-gray-500 mt-0.5">{label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Chart + Summary */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Weekly attendance chart */}
                    <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="font-semibold text-gray-900">Attendance — Last 7 Days</h3>
                                <p className="text-xs text-gray-400 mt-0.5">Students marked present per day</p>
                            </div>
                            <span className="badge-green">Live</span>
                        </div>
                        {weeklyData.length === 0 ? (
                            <div className="h-48 flex items-center justify-center text-gray-300 text-sm">No attendance data yet</div>
                        ) : (
                            <div className="h-48 flex items-end gap-3">
                                {weeklyData.map((day, i) => (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                        <span className="text-[11px] font-semibold text-gray-500">{day.present}</span>
                                        <div className="w-full bg-blue-50 rounded-lg overflow-hidden group h-36 relative">
                                            <div
                                                className="absolute bottom-0 left-0 right-0 bg-blue-500 rounded-lg transition-all duration-700 group-hover:bg-blue-600"
                                                style={{ height: `${Math.round((day.present / maxPresent) * 100)}%`, minHeight: day.present > 0 ? '4px' : '0' }}
                                            >
                                                <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap transition-opacity font-semibold">
                                                    {day.percentage}%
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-medium text-gray-400 uppercase text-center">{day.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Quick summary */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <h3 className="font-semibold text-gray-900 mb-5">Quick Summary</h3>
                        <div className="space-y-4">
                            {[
                                { label: 'Departments',      value: stats.departments,    Icon: BuildingIcon, color: 'bg-blue-50 text-blue-600' },
                                { label: 'Courses',          value: stats.courses,        Icon: BookIcon,    color: 'bg-purple-50 text-purple-600' },
                                { label: 'Faculty Members',  value: stats.faculty,        Icon: UsersIcon,   color: 'bg-indigo-50 text-indigo-600' },
                                { label: 'Students',         value: stats.students,       Icon: GradCapIcon, color: 'bg-emerald-50 text-emerald-600' },
                            ].map(({ label, value, Icon, color }) => (
                                <div key={label} className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <p className="text-sm text-gray-700 flex-1">{label}</p>
                                    <p className="text-base font-bold text-gray-900">{value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Recent students */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold text-gray-900">Recent Student Registrations</h3>
                            <p className="text-xs text-gray-400 mt-0.5">Latest accounts created</p>
                        </div>
                        <Link to="/admin/attendance-report" className="text-xs font-semibold text-blue-600 hover:underline">
                            View Reports →
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    {['Name', 'Email', 'Department', 'Status'].map(h => (
                                        <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {recentStudents.length === 0 ? (
                                    <tr><td colSpan={4} className="px-6 py-10 text-center text-gray-400 text-sm">No students registered yet</td></tr>
                                ) : recentStudents.map(s => (
                                    <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 uppercase flex-shrink-0">
                                                    {s.name.charAt(0)}
                                                </div>
                                                <span className="font-semibold text-gray-900">{s.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-3.5 text-gray-500 text-xs">{s.email}</td>
                                        <td className="px-6 py-3.5">
                                            <span className="badge-gray text-[10px] uppercase tracking-wide">{s.department || 'Unassigned'}</span>
                                        </td>
                                        <td className="px-6 py-3.5">
                                            <span className={s.isActive !== false ? 'badge-green' : 'badge-red'}>
                                                {s.isActive !== false ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
};

export default DashboardPage;
