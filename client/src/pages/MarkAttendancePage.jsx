import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Link, useSearchParams } from 'react-router-dom';
import { RefreshIcon, InfoIcon, BookIcon } from '../components/Icons';

const STATUS_OPTS = ['present', 'absent', 'late'];

const STATUS_PILL = {
    present: 'badge-green',
    absent:  'badge-red',
    late:    'badge-yellow',
};

const STATUS_BTN_ACTIVE = {
    present: 'bg-emerald-500 border-emerald-500 text-white',
    absent:  'bg-red-500 border-red-500 text-white',
    late:    'bg-amber-400 border-amber-400 text-white',
};

const MarkAttendancePage = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const isAdmin = user?.role === 'admin';

    const [courses, setCourses]       = useState([]);
    const [students, setStudents]     = useState([]);
    const [selectedCourse, setCourse] = useState(searchParams.get('course') || '');
    const [selectedDate, setDate]     = useState(new Date().toISOString().split('T')[0]);
    const [records, setRecords]       = useState({});
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage]       = useState({ type: '', text: '' });
    const [saved, setSaved]           = useState(false);

    useEffect(() => {
        api.get('/courses')
            .then(res => setCourses(res.data.data || []))
            .catch(() => setCourses([]));
    }, []);

    const loadStudents = useCallback(async (courseId, date) => {
        if (!courseId) return;
        setLoadingStudents(true); setSaved(false); setMessage({ type: '', text: '' });
        try {
            const [studRes, existingRes] = await Promise.all([
                api.get('/auth/users?role=student'),
                api.get(`/attendance/report?courseId=${courseId}&date=${date}`),
            ]);
            const studs = studRes.data.data || [];
            setStudents(studs);
            const init = {};
            studs.forEach(s => { init[s._id] = { status: 'absent', remarks: '' }; });
            (existingRes.data.data || []).forEach(r => {
                if (r.student?._id && init[r.student._id] !== undefined)
                    init[r.student._id] = { status: r.status, remarks: r.remarks || '' };
            });
            setRecords(init);
        } catch {
            setStudents([]);
            setMessage({ type: 'error', text: 'Failed to load students. Please try again.' });
        } finally { setLoadingStudents(false); }
    }, []);

    useEffect(() => { loadStudents(selectedCourse, selectedDate); }, [selectedCourse, selectedDate, loadStudents]);

    const counts = Object.values(records).reduce(
        (acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc; },
        { present: 0, absent: 0, late: 0 }
    );

    const setAll = (status) => {
        const updated = {};
        students.forEach(s => { updated[s._id] = { ...records[s._id], status }; });
        setRecords(updated);
    };

    const handleSubmit = async () => {
        if (!selectedCourse || students.length === 0) return;
        setSubmitting(true); setMessage({ type: '', text: '' });
        try {
            const recordsArr = students.map(s => ({
                studentId: s._id,
                status:    records[s._id]?.status  || 'absent',
                remarks:   records[s._id]?.remarks || '',
            }));
            await api.post('/attendance/mark', { courseId: selectedCourse, date: selectedDate, records: recordsArr });
            setSaved(true);
            setMessage({ type: 'success', text: `Attendance saved — ${counts.present} present, ${counts.absent} absent, ${counts.late} late.` });
        } catch {
            setMessage({ type: 'error', text: 'Failed to save attendance. Please try again.' });
        } finally { setSubmitting(false); }
    };

    const selectedCourseObj = courses.find(c => c._id === selectedCourse);

    return (
        <div className="animate-in space-y-5">

            {/* Info banner */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-3 flex items-start gap-3">
                <InfoIcon className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-800">
                    <span className="font-semibold">How it works:</span> Select a course and date — students load automatically. Mark each student's status, then click Save. Students can view but cannot modify their own records.
                </p>
            </div>

            {/* Course & Date selector */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <div className="flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-52">
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Course *</label>
                        <select
                            className="input-field"
                            value={selectedCourse}
                            onChange={e => { setCourse(e.target.value); setStudents([]); }}
                        >
                            <option value="">Choose a course...</option>
                            {courses.map(c => (
                                <option key={c._id} value={c._id}>{c.name} ({c.code})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Date *</label>
                        <input
                            type="date" className="input-field"
                            value={selectedDate}
                            max={new Date().toISOString().split('T')[0]}
                            onChange={e => setDate(e.target.value)}
                        />
                    </div>
                    {selectedCourse && (
                        <button
                            onClick={() => loadStudents(selectedCourse, selectedDate)}
                            disabled={loadingStudents}
                            className="btn-secondary py-2.5 px-4 gap-2"
                        >
                            <RefreshIcon className={`w-4 h-4 ${loadingStudents ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    )}
                </div>

                {selectedCourseObj && (
                    <div className="mt-4 pt-4 border-t border-gray-50 flex flex-wrap gap-5 text-xs text-gray-500">
                        <span><b className="text-gray-700">Course:</b> {selectedCourseObj.name}</span>
                        <span><b className="text-gray-700">Code:</b> {selectedCourseObj.code}</span>
                        <span><b className="text-gray-700">Dept:</b> {selectedCourseObj.department?.name || '—'}</span>
                        <span><b className="text-gray-700">Date:</b> {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    </div>
                )}
            </div>

            {/* Status message */}
            {message.text && (
                <div className={`px-4 py-3 rounded-lg text-sm font-medium border ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                    {message.text}
                </div>
            )}

            {/* Empty states */}
            {!selectedCourse && courses.length === 0 && !loadingStudents && (
                <div className="bg-white rounded-xl border border-dashed border-gray-200 text-center py-16">
                    <BookIcon className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">No courses found.</p>
                    {isAdmin ? (
                        <Link to="/admin/courses" className="text-blue-600 hover:underline mt-2 inline-block text-sm font-semibold">
                            Create your first course →
                        </Link>
                    ) : (
                        <p className="text-xs text-gray-400 mt-1">Ask your Administrator to add courses first.</p>
                    )}
                </div>
            )}

            {!selectedCourse && courses.length > 0 && (
                <div className="bg-white rounded-xl border border-dashed border-gray-200 text-center py-16">
                    <p className="text-gray-500 font-medium">Select a course above to start marking attendance.</p>
                </div>
            )}

            {/* Spinner */}
            {loadingStudents && (
                <div className="flex items-center justify-center py-16 bg-white rounded-xl border border-gray-100">
                    <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-3" />
                    <span className="text-sm text-gray-500">Loading students...</span>
                </div>
            )}

            {/* Student list */}
            {!loadingStudents && students.length > 0 && (
                <>
                    {/* Counters + bulk actions */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-4">
                        <div className="flex gap-3">
                            <span className="badge-green">Present: {counts.present}</span>
                            <span className="badge-red">Absent: {counts.absent}</span>
                            <span className="badge-yellow">Late: {counts.late}</span>
                        </div>
                        <div className="hidden sm:block w-px h-5 bg-gray-200" />
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Mark all:</span>
                            {STATUS_OPTS.map(s => (
                                <button key={s} onClick={() => setAll(s)} className="capitalize text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 font-medium transition-colors">
                                    {s}
                                </button>
                            ))}
                        </div>
                        <span className="ml-auto text-xs font-semibold text-gray-400">{students.length} students</span>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    {['#', 'Student', 'Status', 'Remarks'].map(h => (
                                        <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {students.map((student, idx) => {
                                    const rec = records[student._id] || { status: 'absent', remarks: '' };
                                    return (
                                        <tr key={student._id} className={`transition-colors ${rec.status === 'present' ? 'bg-emerald-50/40' : rec.status === 'late' ? 'bg-amber-50/40' : ''}`}>
                                            <td className="px-5 py-3 text-gray-400 text-xs w-10">{idx + 1}</td>
                                            <td className="px-5 py-3">
                                                <p className="font-semibold text-gray-900">{student.name}</p>
                                                <p className="text-gray-400 text-xs">{student.email}</p>
                                            </td>
                                            <td className="px-5 py-3">
                                                <div className="flex gap-1.5 items-center">
                                                    {STATUS_OPTS.map(s => (
                                                        <button
                                                            key={s} type="button" title={s}
                                                            onClick={() => setRecords(prev => ({ ...prev, [student._id]: { ...prev[student._id], status: s } }))}
                                                            className={`w-8 h-8 rounded-full border-2 transition-all text-[11px] font-bold ${rec.status === s ? STATUS_BTN_ACTIVE[s] : 'bg-gray-100 border-gray-200 text-gray-400 hover:border-gray-400'}`}
                                                        >
                                                            {s === 'present' ? 'P' : s === 'absent' ? 'A' : 'L'}
                                                        </button>
                                                    ))}
                                                    <span className={`ml-2 text-xs font-semibold capitalize ${STATUS_PILL[rec.status]}`}>
                                                        {rec.status}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3">
                                                <input
                                                    type="text" placeholder="Optional note..."
                                                    value={rec.remarks}
                                                    onChange={e => setRecords(prev => ({ ...prev, [student._id]: { ...prev[student._id], remarks: e.target.value } }))}
                                                    className="text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 w-36 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Save button */}
                    <div className="flex items-center gap-4">
                        <button
                            id="save-attendance-btn"
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="btn-primary px-8"
                        >
                            {submitting ? 'Saving...' : saved ? 'Update Attendance' : 'Save Attendance'}
                        </button>
                        {saved && (
                            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">Saved successfully</span>
                        )}
                    </div>
                </>
            )}

            {/* No students */}
            {!loadingStudents && selectedCourse && students.length === 0 && !message.text && (
                <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-200">
                    <p className="text-gray-500 font-medium">No students found in the system.</p>
                    <p className="text-xs text-gray-400 mt-1">Ask your Administrator to register students.</p>
                </div>
            )}
        </div>
    );
};

export default MarkAttendancePage;
