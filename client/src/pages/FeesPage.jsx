import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PlusIcon, PencilIcon, TrashIcon, XIcon } from '../components/Icons';

const STATUS_STYLE = {
    paid:    'badge-green',
    pending: 'badge-yellow',
    partial: 'badge-blue',
    overdue: 'badge-red',
};

const EMPTY = { studentName: '', studentEmail: '', course: '', amount: '', paidAmount: '0', dueDate: '', remarks: '' };

const FeesPage = () => {
    const { user } = useAuth();
    const isStudent = user?.role === 'student';
    const [fees, setFees]         = useState([]);
    const [courses, setCourses]   = useState([]);
    const [loading, setLoading]   = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [form, setForm]         = useState(EMPTY);
    const [saving, setSaving]     = useState(false);
    const [error, setError]       = useState('');

    const fetchData = async () => {
        const feesUrl = isStudent ? '/fees/my' : '/fees';
        const [f, c] = await Promise.all([api.get(feesUrl), api.get('/courses')]);
        setFees(f.data.data); setCourses(c.data.data); setLoading(false);
    };
    useEffect(() => { fetchData(); }, [isStudent]);

    const openAdd  = () => { setEditItem(null); setForm(EMPTY); setError(''); setShowModal(true); };
    const openEdit = (f) => {
        setEditItem(f);
        setForm({ studentName: f.studentName, studentEmail: f.studentEmail, course: f.course?._id || '', amount: f.amount, paidAmount: f.paidAmount, dueDate: f.dueDate ? f.dueDate.split('T')[0] : '', remarks: f.remarks || '' });
        setError(''); setShowModal(true);
    };
    const closeModal = () => { setShowModal(false); setError(''); };
    const ch = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault(); setSaving(true); setError('');
        try {
            editItem ? await api.put(`/fees/${editItem._id}`, form) : await api.post('/fees', form);
            await fetchData(); closeModal();
        } catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this fee record?')) return;
        try { await api.delete(`/fees/${id}`); await fetchData(); }
        catch { alert('Failed to delete'); }
    };

    // Summary totals for admin
    const totalAmount = fees.reduce((s, f) => s + (Number(f.amount) || 0), 0);
    const totalPaid   = fees.reduce((s, f) => s + (Number(f.paidAmount) || 0), 0);
    const totalDue    = totalAmount - totalPaid;

    return (
        <div className="animate-in space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Fees Management</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{fees.length} record{fees.length !== 1 ? 's' : ''}</p>
                </div>
                {!isStudent && (
                    <button id="add-fee-btn" onClick={openAdd} className="btn-primary">
                        <PlusIcon className="w-4 h-4" /> Add Fee Record
                    </button>
                )}
            </div>

            {/* Admin summary cards */}
            {!isStudent && fees.length > 0 && (
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Total Billed', value: `₹${totalAmount.toLocaleString('en-IN')}`, color: 'bg-gray-50 text-gray-700' },
                        { label: 'Total Collected', value: `₹${totalPaid.toLocaleString('en-IN')}`, color: 'bg-emerald-50 text-emerald-700' },
                        { label: 'Outstanding', value: `₹${totalDue.toLocaleString('en-IN')}`, color: 'bg-red-50 text-red-700' },
                    ].map(s => (
                        <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
                            <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{s.label}</p>
                            <p className="text-xl font-bold mt-1">{s.value}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Table */}
            {loading ? (
                <div className="flex items-center justify-center h-40">
                    <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    {['Student', 'Course', 'Total', 'Paid', 'Balance', 'Status', 'Due Date', ...(isStudent ? [] : ['Actions'])].map(h => (
                                        <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {fees.length === 0 ? (
                                    <tr><td colSpan={isStudent ? 7 : 8} className="text-center py-16 text-gray-400 text-sm">
                                        No fee records {isStudent ? 'found' : 'yet'}.
                                    </td></tr>
                                ) : fees.map(f => (
                                    <tr key={f._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-gray-900">{f.studentName}</p>
                                            <p className="text-xs text-gray-400">{f.studentEmail}</p>
                                        </td>
                                        <td className="px-5 py-3.5 text-gray-600">{f.course?.name || '—'}</td>
                                        <td className="px-5 py-3.5 font-medium text-gray-900">₹{Number(f.amount).toLocaleString('en-IN')}</td>
                                        <td className="px-5 py-3.5 text-emerald-600 font-medium">₹{Number(f.paidAmount).toLocaleString('en-IN')}</td>
                                        <td className="px-5 py-3.5 text-red-600 font-medium">₹{(f.amount - f.paidAmount).toLocaleString('en-IN')}</td>
                                        <td className="px-5 py-3.5">
                                            <span className={STATUS_STYLE[f.status] || 'badge-gray'}>{f.status}</span>
                                        </td>
                                        <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap text-xs">
                                            {f.dueDate ? new Date(f.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                        </td>
                                        {!isStudent && (
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <button onClick={() => openEdit(f)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Edit">
                                                        <PencilIcon className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDelete(f._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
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
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
                            <h3 className="text-base font-semibold text-gray-900">{editItem ? 'Edit Fee Record' : 'Add Fee Record'}</h3>
                            <button onClick={closeModal} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                            {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2.5 rounded-lg border border-red-100">{error}</p>}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Student Name *</label>
                                <input name="studentName" className="input-field" required value={form.studentName} onChange={ch} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Student Email</label>
                                <input name="studentEmail" type="email" className="input-field" value={form.studentEmail} onChange={ch} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Course *</label>
                                <select name="course" className="input-field" required value={form.course} onChange={ch}>
                                    <option value="">Select Course</option>
                                    {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Total Amount (₹) *</label>
                                    <input name="amount" type="number" className="input-field" required value={form.amount} onChange={ch} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Paid Amount (₹)</label>
                                    <input name="paidAmount" type="number" className="input-field" value={form.paidAmount} onChange={ch} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Due Date</label>
                                <input name="dueDate" type="date" className="input-field" value={form.dueDate} onChange={ch} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Remarks</label>
                                <input name="remarks" className="input-field" value={form.remarks} onChange={ch} placeholder="Optional note..." />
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

export default FeesPage;
