import { useState, useEffect } from 'react';
import api from '../api/axios';
import { PlusIcon, PencilIcon, TrashIcon, XIcon, StarIcon, MapPinIcon, CalendarIcon } from '../components/Icons';

const EMPTY = { title: '', description: '', date: '', venue: '', imageUrl: '', isPublished: true };

const EventsPage = () => {
    const [events, setEvents]       = useState([]);
    const [loading, setLoading]     = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem]   = useState(null);
    const [form, setForm]           = useState(EMPTY);
    const [saving, setSaving]       = useState(false);
    const [error, setError]         = useState('');

    const fetchData = async () => {
        const { data } = await api.get('/events');
        setEvents(data.data); setLoading(false);
    };
    useEffect(() => { fetchData(); }, []);

    const openAdd  = () => { setEditItem(null); setForm(EMPTY); setError(''); setShowModal(true); };
    const openEdit = (ev) => {
        setEditItem(ev);
        setForm({ title: ev.title, description: ev.description || '', date: ev.date ? ev.date.split('T')[0] : '', venue: ev.venue || '', imageUrl: ev.imageUrl || '', isPublished: ev.isPublished });
        setError(''); setShowModal(true);
    };
    const closeModal = () => { setShowModal(false); setError(''); };
    const ch = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault(); setSaving(true); setError('');
        try {
            editItem ? await api.put(`/events/${editItem._id}`, form) : await api.post('/events', form);
            await fetchData(); closeModal();
        } catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this event?')) return;
        try { await api.delete(`/events/${id}`); await fetchData(); }
        catch { alert('Failed to delete'); }
    };

    return (
        <div className="animate-in space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Campus Events</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{events.length} event{events.length !== 1 ? 's' : ''}</p>
                </div>
                <button id="add-event-btn" onClick={openAdd} className="btn-primary">
                    <PlusIcon className="w-4 h-4" /> Add Event
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-40">
                    <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : events.length === 0 ? (
                <div className="bg-white rounded-xl border border-dashed border-gray-200 p-16 text-center">
                    <StarIcon className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">No events yet. Click "Add Event" to create one.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                {['Event', 'Date', 'Venue', 'Status', 'Actions'].map(h => (
                                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {events.map(ev => (
                                <tr key={ev._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-5 py-3.5">
                                        <p className="font-semibold text-gray-900">{ev.title}</p>
                                        {ev.description && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{ev.description}</p>}
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                        <div className="flex items-center gap-1.5 text-gray-600 text-xs">
                                            <CalendarIcon className="w-3.5 h-3.5 text-gray-400" />
                                            {ev.date ? new Date(ev.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        {ev.venue ? (
                                            <div className="flex items-center gap-1.5 text-gray-600 text-xs">
                                                <MapPinIcon className="w-3.5 h-3.5 text-gray-400" />
                                                {ev.venue}
                                            </div>
                                        ) : <span className="text-gray-300">—</span>}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span className={ev.isPublished ? 'badge-green' : 'badge-gray'}>
                                            {ev.isPublished ? 'Published' : 'Draft'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => openEdit(ev)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(ev._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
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
                            <h3 className="text-base font-semibold text-gray-900">{editItem ? 'Edit Event' : 'Add Event'}</h3>
                            <button onClick={closeModal} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                            {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2.5 rounded-lg border border-red-100">{error}</p>}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Event Title *</label>
                                <input name="title" className="input-field" required value={form.title} onChange={ch} placeholder="Annual Sports Day" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Date *</label>
                                    <input name="date" type="date" className="input-field" required value={form.date} onChange={ch} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Venue</label>
                                    <input name="venue" className="input-field" value={form.venue} onChange={ch} placeholder="College Ground" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                                <textarea name="description" className="input-field resize-none" rows={3} value={form.description} onChange={ch} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Image URL</label>
                                <input name="imageUrl" type="url" className="input-field" value={form.imageUrl} onChange={ch} placeholder="https://..." />
                            </div>
                            <label className="flex items-center gap-2.5 cursor-pointer select-none">
                                <input name="isPublished" type="checkbox" checked={form.isPublished} onChange={ch} className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                <span className="text-sm text-gray-700">Publish immediately</span>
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

export default EventsPage;
