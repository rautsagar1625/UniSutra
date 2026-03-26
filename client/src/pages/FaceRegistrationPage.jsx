import { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { CameraIcon, RefreshIcon, CheckIcon } from '../components/Icons';

const FaceRegistrationPage = () => {
    const { user } = useAuth();
    const webcamRef = useRef(null);
    const [imgSrc, setImgSrc] = useState(null);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current.getScreenshot();
        setImgSrc(imageSrc);
        setStatus({ type: '', message: '' });
    }, [webcamRef]);

    const handleRegister = async () => {
        if (!imgSrc) return;
        setLoading(true);
        setStatus({ type: 'info', message: 'Processing face data...' });

        try {
            const response = await api.post('/ai/register-face', { image: imgSrc });
            if (response.data.success) {
                setStatus({ type: 'success', message: 'Face registered successfully! You can now use Face AI Attendance.' });
                setImgSrc(null);
            } else {
                setStatus({ type: 'error', message: response.data.message || 'Registration failed' });
            }
        } catch (error) {
            const msg = error.response?.data?.message || 'Server error. Is the AI service running?';
            setStatus({ type: 'error', message: msg });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-in flex flex-col items-center justify-center">
            <div className="max-w-md w-full space-y-5">
                {/* Header */}
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Face Registration</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Register your face for AI-powered attendance</p>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Instructions */}
                    <div className="px-6 py-4 border-b border-gray-50">
                        <p className="text-sm text-gray-600">
                            Hi <span className="font-semibold text-gray-900">{user?.name}</span>, please look directly at the camera in a well-lit area to register your face.
                        </p>
                    </div>

                    <div className="p-6 space-y-5">
                        {/* Camera / Preview */}
                        <div className="relative aspect-video bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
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

                            {loading && (
                                <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                                    <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                </div>
                            )}

                            {imgSrc && !loading && (
                                <div className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                                    Preview
                                </div>
                            )}
                        </div>

                        {/* Status message */}
                        {status.message && (
                            <div className={`flex items-start gap-2 px-4 py-3 rounded-lg text-sm border ${
                                status.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                status.type === 'error' ? 'bg-red-50 text-red-700 border-red-100' :
                                'bg-blue-50 text-blue-700 border-blue-100'
                            }`}>
                                {status.type === 'success' && <CheckIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />}
                                <span>{status.message}</span>
                            </div>
                        )}

                        {/* Action buttons */}
                        <div className="flex gap-3">
                            {!imgSrc ? (
                                <button
                                    onClick={capture}
                                    className="btn-primary flex-1 gap-2"
                                >
                                    <CameraIcon className="w-4 h-4" />
                                    Capture Photo
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setImgSrc(null)}
                                        disabled={loading}
                                        className="btn-secondary flex-1 gap-2"
                                    >
                                        <RefreshIcon className="w-4 h-4" />
                                        Retake
                                    </button>
                                    <button
                                        onClick={handleRegister}
                                        disabled={loading}
                                        className="btn-primary flex-1 gap-2"
                                    >
                                        <CheckIcon className="w-4 h-4" />
                                        {loading ? 'Registering...' : 'Register Face'}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <p className="text-xs text-gray-400 text-center">
                    Your biometric data is stored securely and used only for attendance verification.
                </p>
            </div>
        </div>
    );
};

export default FaceRegistrationPage;
