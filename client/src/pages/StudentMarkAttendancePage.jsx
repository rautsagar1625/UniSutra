import { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { CameraIcon, CheckIcon, ClockIcon, InfoIcon } from '../components/Icons';

const StudentMarkAttendancePage = () => {
    const [searchParams]  = useSearchParams();
    const sessionId       = searchParams.get('sessionId');
    const navigate        = useNavigate();
    const webcamRef       = useRef(null);

    const [session, setSession]   = useState(null);
    const [loading, setLoading]   = useState(true);
    const [imgSrc, setImgSrc]     = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted]   = useState(false);
    const [error, setError]       = useState('');
    const [timeLeft, setTimeLeft] = useState(0);

    useEffect(() => {
        if (!sessionId) { setError('No session ID provided.'); setLoading(false); return; }
        api.get(`/session/${sessionId}`)
            .then(({ data }) => {
                if (data.data.status !== 'active') {
                    setError('This attendance session has already ended.');
                } else {
                    setSession(data.data);
                    const remaining = Math.max(0, Math.floor((new Date(data.data.expiresAt) - Date.now()) / 1000));
                    setTimeLeft(remaining);
                }
            })
            .catch(() => setError('Session not found or has expired.'))
            .finally(() => setLoading(false));
    }, [sessionId]);

    // Countdown
    useEffect(() => {
        if (timeLeft <= 0) return;
        const t = setTimeout(() => setTimeLeft(prev => Math.max(0, prev - 1)), 1000);
        return () => clearTimeout(t);
    }, [timeLeft]);

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) { setImgSrc(imageSrc); setError(''); }
    }, []);

    const handleSubmit = async () => {
        if (!imgSrc) return;
        if (timeLeft === 0) { setError('Session has expired. You can no longer submit.'); return; }
        setSubmitting(true);
        try {
            await api.post(`/session/${sessionId}/submit`, { photo: imgSrc });
            setSubmitted(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Submission failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const secs = String(timeLeft % 60).padStart(2, '0');

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (submitted) return (
        <div className="animate-in flex flex-col items-center justify-center py-20 space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckIcon className="w-8 h-8 text-emerald-600" strokeWidth={2.5} />
            </div>
            <div className="text-center">
                <h2 className="text-xl font-bold text-gray-900">Attendance Submitted!</h2>
                <p className="text-sm text-gray-500 mt-1">{session?.course?.name} — your attendance has been recorded.</p>
            </div>
            <button onClick={() => navigate('/student')} className="btn-primary px-8">
                Back to Dashboard
            </button>
        </div>
    );

    if (error && !session) return (
        <div className="animate-in flex flex-col items-center justify-center py-20 space-y-4">
            <div className="bg-red-50 border border-red-100 rounded-xl px-6 py-4 text-red-700 text-sm font-medium max-w-md text-center">
                {error}
            </div>
            <button onClick={() => navigate('/student')} className="btn-secondary">
                Back to Dashboard
            </button>
        </div>
    );

    return (
        <div className="animate-in flex flex-col items-center">
            <div className="max-w-md w-full space-y-5">
                {/* Header */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-base font-bold text-gray-900">Mark Attendance</h1>
                            <p className="text-sm text-gray-500 mt-0.5">{session?.course?.name} · {session?.course?.code}</p>
                            <p className="text-xs text-gray-400 mt-0.5">By {session?.faculty?.name}</p>
                        </div>
                        <div className={`text-right ${timeLeft <= 60 ? 'animate-pulse' : ''}`}>
                            <div className={`flex items-center gap-1.5 ${timeLeft <= 60 ? 'text-red-600' : 'text-gray-700'}`}>
                                <ClockIcon className="w-4 h-4" />
                                <span className="text-2xl font-bold font-mono">{mins}:{secs}</span>
                            </div>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wide">Time Left</p>
                        </div>
                    </div>

                    {/* Timer bar */}
                    <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 ${timeLeft <= 60 ? 'bg-red-500' : timeLeft <= 120 ? 'bg-amber-400' : 'bg-blue-500'}`}
                            style={{ width: `${Math.max(0, (timeLeft / 300) * 100)}%` }}
                        />
                    </div>

                    {timeLeft === 0 && (
                        <p className="mt-2 text-xs text-red-600 font-medium">Session expired — submission window has closed.</p>
                    )}
                </div>

                {/* Info */}
                <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 flex items-start gap-2">
                    <InfoIcon className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-800">Look directly at the camera, then click <b>Capture</b>. Review your photo and click <b>Submit</b>.</p>
                </div>

                {/* Camera / Preview */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="relative aspect-video bg-gray-100">
                        {!imgSrc ? (
                            <Webcam
                                audio={false}
                                ref={webcamRef}
                                screenshotFormat="image/jpeg"
                                videoConstraints={{ facingMode: 'user' }}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <img src={imgSrc} alt="captured" className="w-full h-full object-cover" />
                        )}
                        {submitting && (
                            <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                                <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                            </div>
                        )}
                        {imgSrc && !submitting && (
                            <div className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                                Preview
                            </div>
                        )}
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mx-4 mt-3 px-3 py-2 bg-red-50 border border-red-100 rounded-lg text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="p-4 flex gap-3">
                        {!imgSrc ? (
                            <button
                                onClick={capture}
                                disabled={timeLeft === 0}
                                className="btn-primary flex-1 gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <CameraIcon className="w-4 h-4" />
                                Capture Photo
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={() => { setImgSrc(null); setError(''); }}
                                    disabled={submitting}
                                    className="btn-secondary flex-1"
                                >
                                    Retake
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={submitting || timeLeft === 0}
                                    className="btn-primary flex-1 gap-2 disabled:opacity-50"
                                >
                                    <CheckIcon className="w-4 h-4" />
                                    {submitting ? 'Submitting...' : 'Submit Attendance'}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentMarkAttendancePage;
