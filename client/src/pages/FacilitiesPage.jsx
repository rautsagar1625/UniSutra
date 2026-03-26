import { useState, useEffect } from 'react';
import api from '../api/axios';
import { PlusIcon, PencilIcon, TrashIcon, XIcon, LayersIcon } from '../components/Icons';

const EMPTY = { name: '', description: '', imageUrl: '', isAvailable: true };

const FacilitiesPage = () => {
    const [items, setItems]         = useState([]);
    const [loading, setLoading]     = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem]   = useState(null);
    const [form, setForm]           = useState(EMPTY);
    const [saving, setSaving]       = useState(false);
    const [error, setError]         = useState('');

    const fetchData = async () => {
        const { data } = await api.get('/facilities');
        setItems(data.data); setLoading(false);
    };
    useEffect(() => { fetchData(); }, []);

    const openAdd  = () => { setEditItem(null); setForm(EMPTY); setError(''); setShowModal(true); };
    const openEdit = (f) => { setEditItem(f); setForm({ name: f.name, description: f.description || '', imageUrl: f.imageUrl || '', isAvailable: f.isAvailable }); setError(''); setShowModal(true); };
    const closeModal = () => { setShowModal(false); setError(''); };
    const ch = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault(); setSaving(true); setError('');
        try {
            editItem ? await api.put(`/facilities/${editItem._id}`, form) : await api.post('/facilities', form);
            await fetchData(); closeModal();
        } catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this facility?')) return;
        try { await api.delete(`/facilities/${id}`); await fetchData(); }
        catch { alert('Failed to delete'); }
    };

    return (
        <div className="animate-in space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Campus Facilities</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{items.length} facilit{items.length !== 1 ? 'ies' : 'y'}</p>
                </div>
                <button id="add-facility-btn" onClick={openAdd} className="btn-primary">
                    <PlusIcon className="w-4 h-4" /> Add Facility
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-40">
                    <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : items.length === 0 ? (
                <div className="bg-white rounded-xl border border-dashed border-gray-200 p-16 text-center">
                    <LayersIcon className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">No facilities yet. Click "Add Facility" to create one.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.map(f => (
                        <div key={f._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                            <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-semibold text-gray-900">{f.name}</h3>
                                    {f.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{f.description}</p>}
                                </div>
                                <span className={`flex-shrink-0 ${f.isAvailable ? 'badge-green' : 'badge-gray'}`}>
                                    {f.isAvailable ? 'Available' : 'Unavailable'}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 pt-3 border-t border-gray-50">
                                <button onClick={() => openEdit(f)} className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg transition-colors">
                                    <PencilIcon className="w-3.5 h-3.5" /> Edit
                                </button>
                                <button onClick={() => handleDelete(f._id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-red-500 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors">
                                    <TrashIcon className="w-3.5 h-3.5" /> Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h3 className="text-base font-semibold text-gray-900">{editItem ? 'Edit Facility' : 'Add Facility'}</h3>
                            <button onClick={closeModal} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                            {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2.5 rounded-lg border border-red-100">{error}</p>}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Facility Name *</label>
                                <input name="name" className="input-field" required value={form.name} onChange={ch} placeholder="e.g. Library, Computer Lab" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                                <textarea name="description" className="input-field resize-none" rows={3} value={form.description} onChange={ch} placeholder="Describe this facility..." />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Image URL</label>
                                <input name="imageUrl" type="url" className="input-field" value={form.imageUrl} onChange={ch} placeholder="https://..." />
                            </div>
                            <label className="flex items-center gap-2.5 cursor-pointer select-none">
                                <input name="isAvailable" type="checkbox" checked={form.isAvailable} onChange={ch} className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                <span className="text-sm text-gray-700">Currently available</span>
                            </label>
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

export default FacilitiesPage;
