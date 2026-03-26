import { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { CameraIcon, CheckIcon, InfoIcon } from '../components/Icons';

const FaceAttendancePage = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const webcamRef = useRef(null);
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const [scanResults, setScanResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });

    useEffect(() => {
        api.get('/courses').then(res => setCourses(res.data.data));
    }, []);

    const handleScan = useCallback(async () => {
        if (!selectedCourse) {
            setStatus({ type: 'error', message: 'Please select a course first.' });
            return;
        }

        const imageSrc = webcamRef.current.getScreenshot();
        if (!imageSrc) return;

        setLoading(true);
        try {
            const response = await api.post('/ai/match-face', {
                image: imageSrc,
                courseId: selectedCourse,
                date: new Date().toISOString()
            });

            if (response.data.success && response.data.student) {
                const match = response.data.student;
                if (!scanResults.some(r => r.id === match.id)) {
                    setScanResults(prev => [match, ...prev]);
                    setStatus({ type: 'success', message: `Matched: ${match.name}` });
                } else {
                    setStatus({ type: 'info', message: `${match.name} is already marked.` });
                }
            } else if (response.data.success && !response.data.match) {
                setStatus({ type: 'error', message: 'No match found. Try again.' });
            }
        } catch (error) {
            const msg = error.response?.data?.message || 'Server error';
            setStatus({ type: 'error', message: msg });
        } finally {
            setLoading(false);
        }
    }, [selectedCourse, scanResults, webcamRef]);

    useEffect(() => {
        let interval;
        if (isScanning && selectedCourse) {
            interval = setInterval(() => {
                if (!loading) handleScan();
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [isScanning, selectedCourse, loading, handleScan]);

    const toggleScanning = () => {
        if (!selectedCourse) {
            setStatus({ type: 'error', message: 'Please select a course first.' });
            return;
        }
        setIsScanning(!isScanning);
        setStatus({ type: 'info', message: !isScanning ? 'Scan active. Face detection running...' : 'Scanning paused.' });
    };

    return (
        <div className="animate-in space-y-5">
            {/* Info banner */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-3 flex items-start gap-3">
                <InfoIcon className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-800">
                    <span className="font-semibold">How it works:</span> Select a course, then start scanning. The AI will automatically detect and mark attendance for recognized students every 3 seconds.
                </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-5">
                {/* Camera Section */}
                <div className="flex-1">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CameraIcon className="w-4 h-4 text-gray-400" />
                                <h1 className="text-sm font-semibold text-gray-700">Face AI Attendance</h1>
                            </div>
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${isScanning ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-gray-100 text-gray-500'}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${isScanning ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                                {isScanning ? 'Live Scanning' : 'Idle'}
                            </span>
                        </div>

                        <div className="p-5">
                            {courses.length === 0 ? (
                                <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200 mb-5">
                                    <p className="text-gray-500 font-medium text-sm">No courses available.</p>
                                    {isAdmin ? (
                                        <Link to="/admin/courses" className="text-blue-600 hover:underline mt-2 inline-block text-sm font-semibold">
                                            Create your first course →
                                        </Link>
                                    ) : (
                                        <p className="text-xs text-gray-400 mt-1">Contact your Administrator to add courses.</p>
                                    )}
                                </div>
                            ) : (
                                <div className="mb-5 flex flex-wrap gap-4 items-end">
                                    <div className="flex-1 min-w-52">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Course *</label>
                                        <select
                                            className="input-field"
                                            value={selectedCourse}
                                            onChange={(e) => setSelectedCourse(e.target.value)}
                                        >
                                            <option value="">Choose a course...</option>
                                            {courses.map(c => (
                                                <option key={c._id} value={c._id}>{c.name} ({c.code})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button
                                        onClick={toggleScanning}
                                        className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${isScanning
                                            ? 'bg-red-500 hover:bg-red-600 text-white'
                                            : 'btn-primary'
                                        }`}
                                    >
                                        {isScanning ? 'Stop Scanning' : 'Start Scanning'}
                                    </button>
                                </div>
                            )}

                            <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
                                <Webcam
                                    audio={false}
                                    ref={webcamRef}
                                    screenshotFormat="image/jpeg"
                                    className="w-full h-full object-cover"
                                />

                                {isScanning && (
                                    <div className="absolute inset-0 pointer-events-none">
                                        <div className="absolute top-3 left-3 w-10 h-10 border-t-2 border-l-2 border-blue-400 rounded-tl-lg" />
                                        <div className="absolute top-3 right-3 w-10 h-10 border-t-2 border-r-2 border-blue-400 rounded-tr-lg" />
                                        <div className="absolute bottom-3 left-3 w-10 h-10 border-b-2 border-l-2 border-blue-400 rounded-bl-lg" />
                                        <div className="absolute bottom-3 right-3 w-10 h-10 border-b-2 border-r-2 border-blue-400 rounded-br-lg" />
                                    </div>
                                )}

                                {loading && (
                                    <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-lg text-white text-xs font-medium flex items-center gap-2">
                                        <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                                        Analyzing...
                                    </div>
                                )}
                            </div>

                            {status.message && (
                                <div className={`mt-4 px-4 py-3 rounded-lg text-sm font-medium border ${
                                    status.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                    status.type === 'error' ? 'bg-red-50 text-red-700 border-red-100' :
                                    'bg-blue-50 text-blue-700 border-blue-100'
                                }`}>
                                    {status.message}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Results Section */}
                <div className="w-full lg:w-80">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col h-full">
                        <div className="px-5 py-4 border-b border-gray-50">
                            <h2 className="text-sm font-semibold text-gray-700">Session Attendance</h2>
                            <p className="text-xs text-gray-400 mt-0.5">Students matched this session</p>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-2 max-h-96">
                            {scanResults.length === 0 ? (
                                <div className="flex flex-col items-center justify-center text-center py-12 text-gray-400">
                                    <CameraIcon className="w-10 h-10 text-gray-200 mb-3" />
                                    <p className="text-sm font-medium">No matches yet</p>
                                    <p className="text-xs mt-1">Start scanning to detect students</p>
                                </div>
                            ) : (
                                scanResults.map(s => (
                                    <div key={s.id} className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                            {s.name.charAt(0)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm text-gray-900 truncate">{s.name}</p>
                                            <p className="text-xs text-gray-400 truncate">{s.email}</p>
                                        </div>
                                        <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                                            <CheckIcon className="w-3 h-3 text-white" strokeWidth={3} />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="px-5 py-3 border-t border-gray-50 bg-gray-50/50 rounded-b-xl flex items-center justify-between">
                            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Total Matched</span>
                            <span className="text-sm font-bold text-blue-600">{scanResults.length}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FaceAttendancePage;
