import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { CheckIcon, UsersIcon, ClockIcon, CameraIcon } from '../components/Icons';

const LiveSessionPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [session, setSession]       = useState(null);
    const [loading, setLoading]       = useState(true);
    const [timeLeft, setTimeLeft]     = useState(0);
    const [finalizing, setFinalizing] = useState(false);
    const [done, setDone]             = useState(null); // { present, absent, total }
    const [error, setError]           = useState('');

    const fetchSession = useCallback(async () => {
        try {
            const { data } = await api.get(`/session/${id}`);
            setSession(data.data);
            const remaining = Math.max(0, Math.floor((new Date(data.data.expiresAt) - Date.now()) / 1000));
            setTimeLeft(remaining);
        } catch {
            setError('Failed to load session.');
        } finally {
            setLoading(false);
        }
    }, [id]);

    // Poll every 3 seconds for new submissions
    useEffect(() => {
        fetchSession();
        const interval = setInterval(() => {
            if (!done) fetchSession();
        }, 3000);
        return () => clearInterval(interval);
    }, [fetchSession, done]);

    // Countdown tick every second
    useEffect(() => {
        if (timeLeft <= 0) return;
        const t = setTimeout(() => setTimeLeft(prev => Math.max(0, prev - 1)), 1000);
        return () => clearTimeout(t);
    }, [timeLeft]);

    const handleFinalize = async () => {
        setFinalizing(true);
        try {
            const { data } = await api.post(`/session/${id}/finalize`);
            setDone(data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to finalize.');
        } finally {
            setFinalizing(false);
        }
    };

    const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const secs = String(timeLeft % 60).padStart(2, '0');
    const isExpired = timeLeft === 0 && session?.status === 'active';
    const isClosed  = session?.status === 'closed';

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (error) return (
        <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-xl text-sm">{error}</div>
    );

    // Finalized view
    if (done) return (
        <div className="animate-in flex flex-col items-center justify-center py-16 space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckIcon className="w-8 h-8 text-emerald-600" strokeWidth={2.5} />
            </div>
            <div className="text-center">
                <h2 className="text-xl font-bold text-gray-900">Attendance Finalized</h2>
                <p className="text-sm text-gray-500 mt-1">{session?.course?.name} · {new Date(session?.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            </div>
            <div className="flex gap-6 text-center">
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-8 py-4">
                    <p className="text-3xl font-bold text-emerald-600">{done.present}</p>
                    <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mt-1">Present</p>
                </div>
                <div className="bg-red-50 border border-red-100 rounded-xl px-8 py-4">
                    <p className="text-3xl font-bold text-red-500">{done.absent}</p>
                    <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mt-1">Absent</p>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-xl px-8 py-4">
                    <p className="text-3xl font-bold text-gray-700">{done.total}</p>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-1">Total</p>
                </div>
            </div>
            <button onClick={() => navigate('/faculty')} className="btn-primary px-8">
                Back to Dashboard
            </button>
        </div>
    );

    const submissions = session?.submissions || [];
    const pct = session?.expiresAt
        ? Math.max(0, Math.min(100, (timeLeft / 300) * 100))
        : 0;

    return (
        <div className="animate-in space-y-5">
            {/* Session header */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <div className="flex flex-wrap items-center gap-4 justify-between">
                    <div>
                        <h1 className="text-lg font-bold text-gray-900">Live Attendance Session</h1>
                        <p className="text-sm text-gray-500 mt-0.5">
                            {session?.course?.name} <span className="text-gray-300 mx-1">·</span>
                            <span className="font-medium text-gray-600">{session?.course?.code}</span>
                        </p>
                    </div>

                    {isClosed ? (
                        <span className="badge-gray text-sm px-4 py-2">Session Closed</span>
                    ) : (
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <p className={`text-2xl font-bold font-mono ${timeLeft <= 60 ? 'text-red-600 animate-pulse' : 'text-gray-900'}`}>
                                    {mins}:{secs}
                                </p>
                                <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide">Time Remaining</p>
                            </div>
                            <button
                                onClick={handleFinalize}
                                disabled={finalizing}
                                className="btn-primary px-6"
                            >
                                {finalizing ? 'Finalizing...' : 'Finalize Attendance'}
                            </button>
                        </div>
                    )}
                </div>

                {/* Countdown bar */}
                {!isClosed && (
                    <div className="mt-4 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 ${timeLeft <= 60 ? 'bg-red-500' : timeLeft <= 120 ? 'bg-amber-400' : 'bg-blue-500'}`}
                            style={{ width: `${pct}%` }}
                        />
                    </div>
                )}

                {(isExpired || isClosed) && !done && (
                    <div className="mt-3 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-4 py-3 flex items-center justify-between">
                        <span>Session has ended. Ready to submit attendance records.</span>
                        <button
                            onClick={handleFinalize}
                            disabled={finalizing}
                            className="btn-primary text-xs px-4 py-2"
                        >
                            {finalizing ? 'Finalizing...' : 'Finalize Now'}
                        </button>
                    </div>
                )}
            </div>

            {/* Submissions */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <UsersIcon className="w-4 h-4 text-gray-400" />
                        <h3 className="text-sm font-semibold text-gray-700">Student Submissions</h3>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="badge-green">{submissions.length} present</span>
                        {!isClosed && (
                            <span className="flex items-center gap-1.5 text-xs text-gray-400">
                                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block" />
                                Live
                            </span>
                        )}
                    </div>
                </div>

                {submissions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                        <CameraIcon className="w-10 h-10 text-gray-200 mb-3" />
                        <p className="text-sm font-medium">Waiting for students to submit...</p>
                        <p className="text-xs mt-1">Students can mark attendance from their dashboard</p>
                    </div>
                ) : (
                    <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {submissions.map(sub => (
                            <div key={sub._id} className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-100 bg-emerald-50/40">
                                {sub.photo ? (
                                    <img
                                        src={sub.photo}
                                        alt={sub.student?.name}
                                        className="w-16 h-16 rounded-xl object-cover border-2 border-emerald-200"
                                    />
                                ) : (
                                    <div className="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg">
                                        {sub.student?.name?.charAt(0) || '?'}
                                    </div>
                                )}
                                <div className="text-center min-w-0 w-full">
                                    <p className="text-xs font-semibold text-gray-800 truncate">{sub.student?.name}</p>
                                    <p className="text-[10px] text-gray-400 truncate">{sub.student?.email}</p>
                                    <div className="flex items-center justify-center gap-1 mt-1">
                                        <div className="w-3 h-3 rounded-full bg-emerald-500 flex items-center justify-center">
                                            <CheckIcon className="w-2 h-2 text-white" strokeWidth={3} />
                                        </div>
                                        <span className="text-[10px] text-emerald-600 font-semibold">Present</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-3">
                <p className="text-sm text-blue-800">
                    <span className="font-semibold">Instructions:</span> Students have 5 minutes to submit their attendance from the dashboard. Once the timer ends, click <b>Finalize Attendance</b> to mark present/absent and save records.
                </p>
            </div>
        </div>
    );
};

export default LiveSessionPage;
