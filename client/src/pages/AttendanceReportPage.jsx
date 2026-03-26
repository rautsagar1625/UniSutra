import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { InfoIcon, ChartIcon } from '../components/Icons';

const STATUS_PILL = {
    present: 'badge-green',
    absent:  'badge-red',
    late:    'badge-yellow',
};

const AttendanceReportPage = () => {
    const { user } = useAuth();
    const isStudent = user?.role === 'student';

    const [courses, setCourses]     = useState([]);
    const [students, setStudents]   = useState([]);
    const [records, setRecords]     = useState([]);
    const [loading, setLoading]     = useState(false);
    const [filters, setFilters]     = useState({ courseId: '', studentId: '', date: '' });

    // Student state
    const [myData, setMyData]       = useState({ summary: {}, data: [] });
    const [myLoading, setMyLoading] = useState(false);

    useEffect(() => {
        if (isStudent) {
            setMyLoading(true);
            api.get('/attendance/my')
                .then(res => setMyData(res.data))
                .catch(() => {})
                .finally(() => setMyLoading(false));
            api.get('/courses').then(res => setCourses(res.data.data || [])).catch(() => {});
        } else {
            Promise.all([api.get('/courses'), api.get('/auth/users?role=student')])
                .then(([c, s]) => { setCourses(c.data.data || []); setStudents(s.data.data || []); })
                .catch(() => {});
        }
    }, [isStudent]);

    const handleStudentCourseFilter = async (courseId) => {
        setMyLoading(true);
        const url = courseId ? `/attendance/my?courseId=${courseId}` : '/attendance/my';
        api.get(url).then(res => setMyData(res.data)).catch(() => {}).finally(() => setMyLoading(false));
    };

    const fetchReport = async () => {
        if (!filters.courseId) { alert('Please select a course'); return; }
        setLoading(true);
        const params = new URLSearchParams({ courseId: filters.courseId });
        if (filters.studentId) params.append('studentId', filters.studentId);
        if (filters.date) params.append('date', filters.date);
        api.get(`/attendance/report?${params}`)
            .then(res => setRecords(res.data.data || []))
            .catch(() => {})
            .finally(() => setLoading(false));
    };

    const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

    // ── Student View ────────────────────────────────────────────
    if (isStudent) {
        const summary  = myData.summary || {};
        const pct      = summary.percentage || 0;
        const allRecs  = myData.data || [];

        // Per-course breakdown
        const courseMap = {};
        allRecs.forEach(r => {
            const id = r.course?._id || 'unknown';
            if (!courseMap[id]) courseMap[id] = { name: r.course?.name || 'Unknown', code: r.course?.code || '', total: 0, present: 0, late: 0, absent: 0 };
            courseMap[id].total++;
            courseMap[id][r.status] = (courseMap[id][r.status] || 0) + 1;
        });
        const breakdown = Object.values(courseMap);

        return (
            <div className="animate-in space-y-6">
                {/* Info banner */}
                <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-3 flex items-start gap-3">
                    <InfoIcon className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-800">
                        <span className="font-semibold">Read-only:</span> Your attendance is recorded by your faculty during each class. If you notice an error, please contact your faculty.
                    </p>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Classes', value: summary.total || 0,   color: 'bg-blue-50 text-blue-700' },
                        { label: 'Present',        value: summary.present || 0, color: 'bg-emerald-50 text-emerald-700' },
                        { label: 'Absent',         value: summary.absent || 0,  color: 'bg-red-50 text-red-700' },
                        { label: 'Attendance %',   value: `${pct}%`,            color: pct >= 75 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700' },
                    ].map(s => (
                        <div key={s.label} className={`rounded-xl p-5 ${s.color} border border-opacity-20`}>
                            <p className="text-2xl font-bold">{s.value}</p>
                            <p className="text-xs font-semibold uppercase tracking-wide mt-1 opacity-70">{s.label}</p>
                        </div>
                    ))}
                </div>

                {/* Per-course breakdown */}
                {breakdown.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <ChartIcon className="w-4 h-4 text-gray-400" />
                            Attendance by Course
                        </h3>
                        <div className="space-y-3">
                            {breakdown.map(c => {
                                const coursePct = c.total > 0 ? Math.round(((c.present + c.late) / c.total) * 100) : 0;
                                return (
                                    <div key={c.code} className="flex items-center gap-4">
                                        <div className="w-40 flex-shrink-0">
                                            <p className="text-sm font-semibold text-gray-800 truncate">{c.name}</p>
                                            <p className="text-[10px] text-gray-400 font-semibold uppercase">{c.code}</p>
                                        </div>
                                        <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                                            <div
                                                className={`h-2 rounded-full transition-all duration-700 ${coursePct >= 75 ? 'bg-emerald-500' : coursePct >= 50 ? 'bg-amber-400' : 'bg-red-400'}`}
                                                style={{ width: `${coursePct}%` }}
                                            />
                                        </div>
                                        <span className={`w-10 text-right text-xs font-bold ${coursePct >= 75 ? 'text-emerald-600' : coursePct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                            {coursePct}%
                                        </span>
                                        <span className="text-[11px] text-gray-400 w-20 text-right">{c.present + c.late}/{c.total}</span>
                                    </div>
                                );
                            })}
                        </div>
                        {pct < 75 && (
                            <p className="mt-4 text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2 border border-amber-100 font-medium">
                                Your overall attendance is below 75%. Please attend more classes to avoid academic penalties.
                            </p>
                        )}
                    </div>
                )}

                {/* Detailed records */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-50 flex flex-wrap items-center gap-4">
                        <h3 className="text-sm font-semibold text-gray-700 flex-1">Detailed Records</h3>
                        <select
                            className="input-field w-auto py-2 text-sm"
                            onChange={e => handleStudentCourseFilter(e.target.value)}
                        >
                            <option value="">All Courses</option>
                            {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    {['Course', 'Date', 'Status', 'Remarks'].map(h => (
                                        <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {myLoading ? (
                                    <tr><td colSpan={4} className="px-5 py-12 text-center text-gray-400 text-sm">Loading...</td></tr>
                                ) : allRecs.length === 0 ? (
                                    <tr><td colSpan={4} className="px-5 py-12 text-center text-gray-400 text-sm">No records found.</td></tr>
                                ) : allRecs.map(rec => (
                                    <tr key={rec._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-gray-900">{rec.course?.name}</p>
                                            <p className="text-xs text-gray-400">{rec.course?.code}</p>
                                        </td>
                                        <td className="px-5 py-3.5 text-gray-600 text-xs">
                                            {new Date(rec.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className={`capitalize ${STATUS_PILL[rec.status] || 'badge-gray'}`}>{rec.status}</span>
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-gray-400 italic">{rec.remarks || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    // ── Faculty / Admin View ─────────────────────────────────────
    return (
        <div className="animate-in space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="font-semibold text-gray-900">Generate Attendance Report</h2>
                        <p className="text-xs text-gray-400 mt-0.5">Filter by course, student, or date</p>
                    </div>
                    <button
                        onClick={fetchReport}
                        disabled={loading}
                        className="btn-primary"
                    >
                        {loading ? 'Loading...' : 'Generate Report'}
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Course *</label>
                        <select name="courseId" value={filters.courseId} onChange={handleFilterChange} className="input-field">
                            <option value="">Select Course...</option>
                            {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Student (Optional)</label>
                        <select name="studentId" value={filters.studentId} onChange={handleFilterChange} className="input-field">
                            <option value="">All Students</option>
                            {students.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Date (Optional)</label>
                        <input type="date" name="date" value={filters.date} onChange={handleFilterChange} className="input-field" />
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                {['Student', 'Date', 'Status', 'Marked By', 'Remarks'].map(h => (
                                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-400 text-sm">Generating report...</td></tr>
                            ) : records.length === 0 ? (
                                <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-400 text-sm">
                                    {filters.courseId ? 'No records found for the selected filters.' : 'Select a course and click "Generate Report".'}
                                </td></tr>
                            ) : records.map(rec => (
                                <tr key={rec._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-5 py-3.5">
                                        <p className="font-semibold text-gray-900">{rec.student?.name}</p>
                                        <p className="text-xs text-gray-400">{rec.student?.email}</p>
                                    </td>
                                    <td className="px-5 py-3.5 text-gray-600 text-xs">
                                        {new Date(rec.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span className={`capitalize ${STATUS_PILL[rec.status] || 'badge-gray'}`}>{rec.status}</span>
                                    </td>
                                    <td className="px-5 py-3.5 text-gray-600 text-sm">{rec.markedBy?.name || 'System'}</td>
                                    <td className="px-5 py-3.5 text-xs text-gray-400 italic">{rec.remarks || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AttendanceReportPage;
