import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PlusIcon, PencilIcon, TrashIcon, XIcon, ClockIcon, InfoIcon } from '../components/Icons';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EMPTY = { department: '', course: '', faculty: '', subject: '', dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:00', room: '' };

const TimetablePage = () => {
    const { user } = useAuth();
    const isAdmin   = user?.role === 'admin';
    const isFaculty = user?.role === 'faculty';

    const [slots, setSlots]           = useState([]);
    const [departments, setDepts]     = useState([]);
    const [courses, setCourses]       = useState([]);
    const [faculty, setFaculty]       = useState([]);
    const [loading, setLoading]       = useState(true);
    const [showModal, setShowModal]   = useState(false);
    const [editItem, setEditItem]     = useState(null);
    const [form, setForm]             = useState(EMPTY);
    const [saving, setSaving]         = useState(false);
    const [error, setError]           = useState('');
    const [filterDay, setFilterDay]   = useState('');

    const fetchAll = async () => {
        try {
            const endpoint = isFaculty ? '/timetable/my' : '/timetable';
            const slotsRes = await api.get(endpoint);
            setSlots(slotsRes.data.data || []);

            if (isAdmin) {
                // Use allSettled so one failure doesn't block others
                const [deptsRes, coursesRes, facultyRes] = await Promise.allSettled([
                    api.get('/departments'),
                    api.get('/courses'),
                    api.get('/auth/users?role=faculty'),
                ]);
                if (deptsRes.status  === 'fulfilled') setDepts(deptsRes.value.data.data   || []);
                if (coursesRes.status === 'fulfilled') setCourses(coursesRes.value.data.data || []);
                if (facultyRes.status === 'fulfilled') setFaculty(facultyRes.value.data.data || []);
            }
        } catch {
            // slots fetch failed — silently degrade
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => { fetchAll(); }, []);

    const openAdd  = () => { setEditItem(null); setForm(EMPTY); setError(''); setShowModal(true); };
    const openEdit = (s) => {
        setEditItem(s);
        setForm({ department: s.department?._id || '', course: s.course?._id || '', faculty: s.faculty?._id || '', subject: s.subject, dayOfWeek: s.dayOfWeek, startTime: s.startTime, endTime: s.endTime, room: s.room || '' });
        setError(''); setShowModal(true);
    };
    const closeModal = () => { setShowModal(false); setError(''); };
    const ch = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault(); setSaving(true); setError('');
        if (form.startTime >= form.endTime) { setError('End time must be after start time.'); setSaving(false); return; }
        try {
            editItem ? await api.put(`/timetable/${editItem._id}`, form) : await api.post('/timetable', form);
            await fetchAll(); closeModal();
        } catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this timetable slot?')) return;
        await api.delete(`/timetable/${id}`); await fetchAll();
    };

    const filtered   = filterDay ? slots.filter(s => s.dayOfWeek === filterDay) : slots;
    const byDay      = DAYS.reduce((acc, d) => { acc[d] = filtered.filter(s => s.dayOfWeek === d); return acc; }, {});
    const activeDays = DAYS.filter(d => !filterDay || d === filterDay);

    // Column headers: admin sees "Actions", others don't
    const headers = ['Time', 'Subject', 'Course', 'Faculty', 'Room', ...(isAdmin ? ['Actions'] : [])];

    return (
        <div className="animate-in space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">
                        {isFaculty ? 'My Schedule' : 'Timetable'}
                    </h1>
                    <p className="text-sm text-gray-500 mt-0.5">{slots.length} slot{slots.length !== 1 ? 's' : ''} scheduled</p>
                </div>
                <div className="flex items-center gap-3">
                    <select value={filterDay} onChange={e => setFilterDay(e.target.value)} className="input-field w-36 py-2">
                        <option value="">All Days</option>
                        {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    {isAdmin && (
                        <button id="add-slot-btn" onClick={openAdd} className="btn-primary">
                            <PlusIcon className="w-4 h-4" /> Add Slot
                        </button>
                    )}
                </div>
            </div>

            {/* Read-only notice for students */}
            {user?.role === 'student' && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-blue-800">
                    <span className="font-semibold">View only:</span> Your timetable is set by the administration. Contact the admin if you see any errors.
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center h-40">
                    <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-xl border border-dashed border-gray-200 p-16 text-center">
                    <ClockIcon className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">
                        {isFaculty ? 'No classes scheduled for you.' : 'No timetable slots yet.'}
                        {isAdmin && ' Click "Add Slot" to begin.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-5">
                    {activeDays.map(day => (
                        byDay[day].length === 0 ? null : (
                            <div key={day}>
                                <div className="flex items-center gap-3 mb-2">
                                    <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">{day}</h2>
                                    <div className="flex-1 h-px bg-gray-100" />
                                    <span className="text-xs text-gray-400">{byDay[day].length} slot{byDay[day].length !== 1 ? 's' : ''}</span>
                                </div>
                                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 border-b border-gray-100">
                                            <tr>
                                                {headers.map(h => (
                                                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {byDay[day].map(s => (
                                                <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-5 py-3.5">
                                                        <div className="flex items-center gap-1.5 font-semibold text-gray-700">
                                                            <ClockIcon className="w-3.5 h-3.5 text-gray-400" />
                                                            {s.startTime} – {s.endTime}
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-3.5 font-medium text-gray-900">{s.subject}</td>
                                                    <td className="px-5 py-3.5">
                                                        <p className="text-blue-600 font-medium">{s.course?.name || '—'}</p>
                                                        <p className="text-[10px] text-gray-400 font-semibold uppercase">{s.course?.code}</p>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-gray-600">{s.faculty?.name || '—'}</td>
                                                    <td className="px-5 py-3.5 text-gray-500">{s.room || <span className="text-gray-300">—</span>}</td>
                                                    {isAdmin && (
                                                        <td className="px-5 py-3.5">
                                                            <div className="flex items-center gap-1">
                                                                <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                                                                    <PencilIcon className="w-4 h-4" />
                                                                </button>
                                                                <button onClick={() => handleDelete(s._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                                                                    <TrashIcon className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )
                    ))}
                </div>
            )}

            {/* Modal — admin only */}
            {showModal && isAdmin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
                            <h3 className="text-base font-semibold text-gray-900">{editItem ? 'Edit Timetable Slot' : 'Add Timetable Slot'}</h3>
                            <button onClick={closeModal} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                            {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2.5 rounded-lg border border-red-100">{error}</p>}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject *</label>
                                <input name="subject" className="input-field" required value={form.subject} onChange={ch} placeholder="e.g. Data Structures" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Day *</label>
                                    <select name="dayOfWeek" className="input-field" value={form.dayOfWeek} onChange={ch}>
                                        {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Room</label>
                                    <input name="room" className="input-field" value={form.room} onChange={ch} placeholder="101" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Time *</label>
                                    <input name="startTime" type="time" className="input-field" required value={form.startTime} onChange={ch} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">End Time *</label>
                                    <input name="endTime" type="time" className="input-field" required value={form.endTime} onChange={ch} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Department</label>
                                <select name="department" className="input-field" value={form.department} onChange={ch}>
                                    <option value="">Select Department</option>
                                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Course *</label>
                                {courses.length === 0 ? (
                                    <div className="flex items-center gap-2 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">
                                        <InfoIcon className="w-4 h-4 flex-shrink-0 text-amber-500" />
                                        <span>No courses yet. <Link to="/admin/courses" className="font-semibold underline">Create courses first →</Link></span>
                                    </div>
                                ) : (
                                    <select name="course" className="input-field" required value={form.course} onChange={ch}>
                                        <option value="">Select Course</option>
                                        {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
                                    </select>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Faculty *</label>
                                {faculty.length === 0 ? (
                                    <div className="flex items-center gap-2 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">
                                        <InfoIcon className="w-4 h-4 flex-shrink-0 text-amber-500" />
                                        <span>No faculty accounts yet. <Link to="/register" className="font-semibold underline">Register faculty first →</Link></span>
                                    </div>
                                ) : (
                                    <select name="faculty" className="input-field" required value={form.faculty} onChange={ch}>
                                        <option value="">Select Faculty</option>
                                        {faculty.map(f => <option key={f._id} value={f._id}>{f.name}</option>)}
                                    </select>
                                )}
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
                                <button type="submit" disabled={saving} className="btn-primary flex-1">
                                    {saving ? 'Saving...' : editItem ? 'Update' : 'Add Slot'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TimetablePage;
