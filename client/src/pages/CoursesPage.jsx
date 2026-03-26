import { useState, useEffect } from 'react';
import api from '../api/axios';
import { PlusIcon, PencilIcon, TrashIcon, XIcon } from '../components/Icons';

const EMPTY = { name: '', code: '', department: '', duration: '', totalFees: '', description: '' };

const CoursesPage = () => {
    const [courses, setCourses]       = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading]       = useState(true);
    const [showModal, setShowModal]   = useState(false);
    const [editItem, setEditItem]     = useState(null);
    const [form, setForm]             = useState(EMPTY);
    const [saving, setSaving]         = useState(false);
    const [error, setError]           = useState('');

    const fetchData = async () => {
        const [c, d] = await Promise.all([api.get('/courses'), api.get('/departments')]);
        setCourses(c.data.data); setDepartments(d.data.data); setLoading(false);
    };
    useEffect(() => { fetchData(); }, []);

    const openAdd  = () => { setEditItem(null); setForm(EMPTY); setError(''); setShowModal(true); };
    const openEdit = (c) => {
        setEditItem(c);
        setForm({ name: c.name, code: c.code, department: c.department?._id || '', duration: c.duration || '', totalFees: c.totalFees || '', description: c.description || '' });
        setError(''); setShowModal(true);
    };
    const closeModal = () => { setShowModal(false); setError(''); };
    const ch = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault(); setSaving(true); setError('');
        try {
            editItem ? await api.put(`/courses/${editItem._id}`, form) : await api.post('/courses', form);
            await fetchData(); closeModal();
        } catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete course "${name}"?`)) return;
        try { await api.delete(`/courses/${id}`); await fetchData(); }
        catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
    };

    return (
        <div className="animate-in space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Courses</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{courses.length} course{courses.length !== 1 ? 's' : ''}</p>
                </div>
                <button id="add-course-btn" onClick={openAdd} className="btn-primary">
                    <PlusIcon className="w-4 h-4" /> Add Course
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <div className="flex items-center justify-center h-40">
                    <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                {['Course', 'Code', 'Department', 'Duration', 'Total Fees', 'Actions'].map(h => (
                                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {courses.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">
                                    No courses yet. Click "Add Course" to create one.
                                </td></tr>
                            ) : courses.map(c => (
                                <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-5 py-3.5">
                                        <p className="font-semibold text-gray-900">{c.name}</p>
                                        {c.description && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{c.description}</p>}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span className="badge-purple font-mono">{c.code}</span>
                                    </td>
                                    <td className="px-5 py-3.5 text-gray-600">{c.department?.name || <span className="text-gray-300">—</span>}</td>
                                    <td className="px-5 py-3.5 text-gray-600">{c.duration || <span className="text-gray-300">—</span>}</td>
                                    <td className="px-5 py-3.5 font-medium text-gray-800">
                                        {c.totalFees ? `₹${Number(c.totalFees).toLocaleString('en-IN')}` : <span className="text-gray-300">—</span>}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Edit">
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(c._id, c.name)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
                            <h3 className="text-base font-semibold text-gray-900">{editItem ? 'Edit Course' : 'Add Course'}</h3>
                            <button onClick={closeModal} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                            {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2.5 rounded-lg border border-red-100">{error}</p>}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Course Name *</label>
                                <input name="name" className="input-field" required value={form.name} onChange={ch} placeholder="e.g. Bachelor of Computer Science" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Code *</label>
                                    <input name="code" className="input-field" required value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="BCS" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Duration</label>
                                    <input name="duration" className="input-field" value={form.duration} onChange={ch} placeholder="3 Years" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Department *</label>
                                <select name="department" className="input-field" required value={form.department} onChange={ch}>
                                    <option value="">Select Department</option>
                                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Total Fees (₹)</label>
                                <input name="totalFees" type="number" className="input-field" value={form.totalFees} onChange={ch} placeholder="50000" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                                <textarea name="description" className="input-field resize-none" rows={2} value={form.description} onChange={ch} placeholder="Short description..." />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
                                <button type="submit" disabled={saving} className="btn-primary flex-1">
                                    {saving ? 'Saving...' : editItem ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CoursesPage;
