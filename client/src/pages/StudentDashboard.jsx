import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/Layout/AppLayout';
import { CalendarIcon, StarIcon, ClockIcon, MapPinIcon, CameraIcon } from '../components/Icons';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const StudentDashboard = () => {
    const [attendanceData, setAttendanceData] = useState({ summary: {}, data: [] });
    const [timetable, setTimetable]           = useState([]);
    const [todaySlots, setTodaySlots]         = useState([]);
    const [events, setEvents]                 = useState([]);
    const [activeSessions, setActiveSessions] = useState([]);
    const [loading, setLoading]               = useState(true);
    const [error, setError]                   = useState('');

    const todayName = DAY_NAMES[new Date().getDay()];

    const pollSessions = useCallback(async () => {
        try {
            const { data } = await api.get('/session/active');
            setActiveSessions(data.data || []);
        } catch { /* silent — polling failure shouldn't break the page */ }
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [attnRes, timeRes, eventsRes] = await Promise.all([
                    api.get('/attendance/my'),
                    api.get('/timetable'),
                    api.get('/events'),
                ]);
                setAttendanceData(attnRes.data);
                const allSlots = timeRes.data.data || [];
                setTimetable(allSlots);
                setTodaySlots(allSlots.filter(s => s.dayOfWeek === todayName));
                const upcoming = (eventsRes.data.data || [])
                    .filter(e => new Date(e.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
                    .sort((a, b) => new Date(a.date) - new Date(b.date));
                setEvents(upcoming);
            } catch {
                setError('Failed to load dashboard data.');
            } finally { setLoading(false); }
        };
        fetchData();
        pollSessions();
    }, [todayName, pollSessions]);

    // Poll for active attendance sessions every 10 seconds
    useEffect(() => {
        const interval = setInterval(pollSessions, 10000);
        return () => clearInterval(interval);
    }, [pollSessions]);

    if (loading) return (
        <AppLayout title="Student Dashboard">
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        </AppLayout>
    );

    if (error) return (
        <AppLayout title="Student Dashboard">
            <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-xl text-sm">{error}</div>
        </AppLayout>
    );

    const summary    = attendanceData.summary || {};
    const percentage = summary.percentage || 0;

    return (
        <AppLayout title="Student Dashboard">
            <div className="space-y-6">

                {/* ── Live attendance notification ──────────────────── */}
                {activeSessions.length > 0 && (
                    <div className="space-y-2">
                        {activeSessions.map(session => (
                            <div key={session._id} className="bg-emerald-50 border-2 border-emerald-300 rounded-xl px-5 py-4 flex items-center justify-between gap-4 animate-pulse-once">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-bold text-emerald-900">
                                            Attendance Open — {session.course?.name}
                                        </p>
                                        <p className="text-xs text-emerald-700 mt-0.5">
                                            By {session.faculty?.name} · Window closes in 5 minutes. Mark now!
                                        </p>
                                    </div>
                                </div>
                                <Link
                                    to={`/student/mark-attendance?sessionId=${session._id}`}
                                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex-shrink-0"
                                >
                                    <CameraIcon className="w-4 h-4" />
                                    Mark Attendance
                                </Link>
                            </div>
                        ))}
                    </div>
                )}

                {/* Stat cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Attendance card */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-sm font-medium text-gray-500">Overall Attendance</p>
                            <span className={percentage >= 75 ? 'badge-green' : 'badge-red'}>
                                {percentage >= 75 ? 'Good Standing' : 'Needs Attention'}
                            </span>
                        </div>
                        <p className={`text-3xl font-bold mb-3 ${percentage >= 75 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {percentage}%
                        </p>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-1000 ${percentage >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`}
                                style={{ width: `${Math.min(percentage, 100)}%` }}
                            />
                        </div>
                        <div className="flex gap-5 mt-3 text-xs text-gray-500">
                            <span>Present: <b className="text-emerald-600">{summary.present || 0}</b></span>
                            <span>Absent: <b className="text-red-500">{summary.absent || 0}</b></span>
                            <span>Total: <b>{summary.total || 0}</b></span>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                            <CalendarIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{todaySlots.length}</p>
                            <p className="text-xs font-medium text-gray-500 mt-0.5">Classes Today</p>
                            <p className="text-[11px] text-gray-400 mt-0.5">{todayName}</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                            <StarIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{events.length}</p>
                            <p className="text-xs font-medium text-gray-500 mt-0.5">Upcoming Events</p>
                        </div>
                    </div>
                </div>

                {/* Today schedule + Events */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900">Today's Schedule</h3>
                            <span className="badge-blue">{todayName}</span>
                        </div>
                        <div className="p-4 space-y-2 max-h-72 overflow-y-auto scrollbar-hide">
                            {todaySlots.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10">
                                    <CalendarIcon className="w-8 h-8 text-gray-200 mb-2" />
                                    <p className="text-sm text-gray-400">No classes today</p>
                                </div>
                            ) : todaySlots.map((slot, i) => (
                                <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="flex-shrink-0 w-14 text-center">
                                        <p className="text-[11px] font-semibold text-gray-600">{slot.startTime}</p>
                                        <p className="text-[10px] text-gray-400">{slot.endTime}</p>
                                    </div>
                                    <div className="w-px h-8 bg-blue-100 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">{slot.subject}</p>
                                        <p className="text-[11px] text-gray-400 font-medium">{slot.course?.code} · {slot.room ? `Room ${slot.room}` : 'TBA'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="font-semibold text-gray-900">Upcoming Events</h3>
                        </div>
                        <div className="p-4 space-y-3 max-h-72 overflow-y-auto scrollbar-hide">
                            {events.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10">
                                    <StarIcon className="w-8 h-8 text-gray-200 mb-2" />
                                    <p className="text-sm text-gray-400">No upcoming events</p>
                                </div>
                            ) : events.slice(0, 5).map(event => (
                                <div key={event._id} className="flex gap-3 px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex flex-col items-center justify-center text-indigo-600 flex-shrink-0">
                                        <span className="text-sm font-bold leading-none">{new Date(event.date).getDate()}</span>
                                        <span className="text-[10px] font-semibold uppercase">{new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}</span>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 truncate">{event.title}</p>
                                        {event.venue && (
                                            <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                                                <MapPinIcon className="w-3 h-3 flex-shrink-0" />
                                                {event.venue}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Low attendance alert */}
                {percentage < 75 && summary.total > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-white text-[10px] font-bold leading-none">!</span>
                        </div>
                        <p className="text-sm text-amber-800">
                            <span className="font-semibold">Attendance Warning:</span> Your attendance is {percentage}%, below the required 75%. Please attend more classes to avoid academic penalties.
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
};

export default StudentDashboard;
