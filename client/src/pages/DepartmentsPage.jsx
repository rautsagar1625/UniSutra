import { useState, useEffect } from 'react';
import api from '../api/axios';
import { PlusIcon, PencilIcon, TrashIcon, XIcon } from '../components/Icons';

const EMPTY = { name: '', code: '', description: '', hodName: '' };

const DepartmentsPage = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading]   = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem]  = useState(null);
    const [form, setForm]          = useState(EMPTY);
    const [saving, setSaving]      = useState(false);
    const [error, setError]        = useState('');

    const fetchData = async () => {
        const { data } = await api.get('/departments');
        setDepartments(data.data); setLoading(false);
    };
    useEffect(() => { fetchData(); }, []);

    const openAdd  = () => { setEditItem(null); setForm(EMPTY); setError(''); setShowModal(true); };
    const openEdit = (d) => { setEditItem(d); setForm({ name: d.name, code: d.code, description: d.description || '', hodName: d.hodName || '' }); setError(''); setShowModal(true); };
    const closeModal = () => { setShowModal(false); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setSaving(true); setError('');
        try {
            editItem ? await api.put(`/departments/${editItem._id}`, form) : await api.post('/departments', form);
            await fetchData(); closeModal();
        } catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete department "${name}"?`)) return;
        try { await api.delete(`/departments/${id}`); await fetchData(); }
        catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
    };

    return (
        <div className="animate-in space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Departments</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{departments.length} department{departments.length !== 1 ? 's' : ''}</p>
                </div>
                <button id="add-dept-btn" onClick={openAdd} className="btn-primary">
                    <PlusIcon className="w-4 h-4" /> Add Department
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
                                {['Department', 'Code', 'Head of Department', 'Status', 'Actions'].map(h => (
                                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {departments.length === 0 ? (
                                <tr><td colSpan={5} className="text-center py-16 text-gray-400 text-sm">
                                    No departments yet. Click "Add Department" to create one.
                                </td></tr>
                            ) : departments.map(d => (
                                <tr key={d._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-5 py-3.5">
                                        <p className="font-semibold text-gray-900">{d.name}</p>
                                        {d.description && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{d.description}</p>}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span className="badge-blue font-mono">{d.code}</span>
                                    </td>
                                    <td className="px-5 py-3.5 text-gray-600">{d.hodName || <span className="text-gray-300">—</span>}</td>
                                    <td className="px-5 py-3.5">
                                        <span className={d.isActive ? 'badge-green' : 'badge-gray'}>
                                            {d.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Edit">
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(d._id, d.name)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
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
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h3 className="text-base font-semibold text-gray-900">{editItem ? 'Edit Department' : 'Add Department'}</h3>
                            <button onClick={closeModal} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                            {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2.5 rounded-lg border border-red-100">{error}</p>}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Department Name *</label>
                                <input className="input-field" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Computer Science" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Code *</label>
                                <input className="input-field" required value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. CS" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Head of Department</label>
                                <input className="input-field" value={form.hodName} onChange={e => setForm({ ...form, hodName: e.target.value })} placeholder="e.g. Dr. Sharma" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                                <textarea className="input-field resize-none" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Short description..." />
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

export default DepartmentsPage;
