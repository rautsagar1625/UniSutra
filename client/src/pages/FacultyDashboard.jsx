import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/Layout/AppLayout';
import { CalendarIcon, UsersIcon, CheckIcon, ClipboardIcon, CameraIcon, ClockIcon } from '../components/Icons';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const FacultyDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats]           = useState({ totalSlots: 0, totalStudents: 0, todayAttendance: 0 });
    const [timetable, setTimetable]   = useState([]);
    const [todaySlots, setTodaySlots] = useState([]);
    const [loading, setLoading]       = useState(true);
    const [error, setError]           = useState('');
    const [startingSession, setStartingSession] = useState(null); // courseId being started

    const todayName = DAY_NAMES[new Date().getDay()];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [timeRes, statsRes] = await Promise.all([
                    api.get('/timetable/my'),
                    api.get('/dashboard/faculty-stats'),
                ]);
                const allSlots = timeRes.data.data || [];
                setTimetable(allSlots);
                setTodaySlots(allSlots.filter(s => s.dayOfWeek === todayName));
                setStats(statsRes.data.data);
            } catch {
                setError('Failed to load data. Please refresh.');
            } finally { setLoading(false); }
        };
        fetchData();
    }, [todayName]);

    const handleStartSession = async (slot) => {
        setStartingSession(slot._id);
        try {
            const { data } = await api.post('/session/start', {
                courseId:    slot.course?._id,
                timetableId: slot._id,
            });
            navigate(`/faculty/live-session/${data.data._id}`);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to start session');
        } finally {
            setStartingSession(null);
        }
    };

    if (loading) return (
        <AppLayout title="Faculty Dashboard">
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        </AppLayout>
    );

    if (error) return (
        <AppLayout title="Faculty Dashboard">
            <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-xl text-sm">{error}</div>
        </AppLayout>
    );

    return (
        <AppLayout title="Faculty Dashboard">
            <div className="space-y-6">
                {/* Stat cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {[
                        { label: "Today's Classes", value: todaySlots.length,     Icon: CalendarIcon, color: 'bg-blue-50 text-blue-600' },
                        { label: 'Total Students',  value: stats.totalStudents,   Icon: UsersIcon,    color: 'bg-purple-50 text-purple-600' },
                        { label: 'Marked Today',    value: stats.todayAttendance, Icon: CheckIcon,    color: 'bg-emerald-50 text-emerald-600' },
                    ].map(({ label, value, Icon, color }) => (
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

                {/* Today's schedule */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold text-gray-900">Today's Class Schedule</h3>
                            <p className="text-xs text-gray-400 mt-0.5">{todayName} · {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                        </div>
                        <span className="badge-blue">{todaySlots.length} class{todaySlots.length !== 1 ? 'es' : ''}</span>
                    </div>

                    {todaySlots.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <CalendarIcon className="w-10 h-10 text-gray-200 mb-3" />
                            <p className="text-sm text-gray-400">No classes scheduled for {todayName}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        {['Time', 'Subject', 'Course', 'Room', 'Actions'].map(h => (
                                            <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {todaySlots.map(slot => (
                                        <tr key={slot._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-1.5 font-semibold text-gray-700">
                                                    <ClockIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                                    {slot.startTime} – {slot.endTime}
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 font-medium text-gray-900">{slot.subject}</td>
                                            <td className="px-5 py-3.5">
                                                <p className="font-semibold text-blue-600 text-sm">{slot.course?.name}</p>
                                                <p className="text-[10px] font-semibold text-gray-400 uppercase mt-0.5">{slot.course?.code}</p>
                                            </td>
                                            <td className="px-5 py-3.5 text-gray-500 text-sm">
                                                {slot.room ? `Room ${slot.room}` : <span className="text-gray-300">TBA</span>}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex flex-wrap gap-2">
                                                    {/* Start Live Session — primary action */}
                                                    <button
                                                        onClick={() => handleStartSession(slot)}
                                                        disabled={startingSession === slot._id}
                                                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <span className={`w-1.5 h-1.5 rounded-full bg-white ${startingSession === slot._id ? 'animate-pulse' : ''}`} />
                                                        {startingSession === slot._id ? 'Starting...' : 'Start Session'}
                                                    </button>
                                                    {/* Manual attendance */}
                                                    <Link
                                                        to={`/faculty/mark-attendance?course=${slot.course?._id}`}
                                                        className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <ClipboardIcon className="w-3.5 h-3.5" />
                                                        Manual
                                                    </Link>
                                                    {/* Face AI */}
                                                    <Link
                                                        to={`/faculty/face-attendance?course=${slot.course?._id}`}
                                                        className="inline-flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <CameraIcon className="w-3.5 h-3.5" />
                                                        Face AI
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* How it works */}
                <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-3">
                    <p className="text-sm text-blue-800">
                        <span className="font-semibold">Start Session</span> opens a 5-minute attendance window — students will see a notification on their dashboard and can submit their photo. You'll see live results and finalize when ready.
                    </p>
                </div>

                {/* Weekly overview */}
                {timetable.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <h3 className="font-semibold text-gray-900 mb-4">Full Weekly Schedule</h3>
                        <div className="flex flex-wrap gap-2">
                            {timetable.map(slot => (
                                <div key={slot._id} className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 text-xs">
                                    <span className="font-semibold text-blue-600">{slot.dayOfWeek.slice(0, 3)}</span>
                                    <span className="text-gray-300 mx-1">·</span>
                                    <span className="font-medium text-gray-700">{slot.startTime}–{slot.endTime}</span>
                                    <span className="text-gray-300 mx-1">·</span>
                                    <span className="text-gray-600">{slot.subject}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
};

export default FacultyDashboard;
