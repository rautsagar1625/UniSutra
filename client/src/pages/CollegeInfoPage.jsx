import { useState, useEffect } from 'react';
import api from '../api/axios';
import { CheckIcon } from '../components/Icons';

const CollegeInfoPage = () => {
    const [form, setForm]       = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving]   = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        api.get('/college').then(({ data }) => {
            setForm(data.data || {}); setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault(); setSaving(true); setMessage({ type: '', text: '' });
        try {
            const { data } = await api.put('/college', form);
            setForm(data.data);
            setMessage({ type: 'success', text: 'College information saved successfully.' });
        } catch {
            setMessage({ type: 'error', text: 'Failed to save. Please try again.' });
        } finally {
            setSaving(false);
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="animate-in max-w-2xl space-y-6">
            <div>
                <h1 className="text-xl font-bold text-gray-900">Institution Profile</h1>
                <p className="text-sm text-gray-500 mt-0.5">Manage your college's public identity and contact details</p>
            </div>

            {message.text && (
                <div className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                    {message.type === 'success' && <CheckIcon className="w-4 h-4 flex-shrink-0" />}
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm">
                <div className="px-6 py-5 space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">College Name *</label>
                        <input type="text" name="name" value={form.name || ''} onChange={handleChange} className="input-field" placeholder="e.g. ABC College of Engineering" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Tagline / Motto</label>
                        <input type="text" name="tagline" value={form.tagline || ''} onChange={handleChange} className="input-field" placeholder="e.g. Excellence in Education" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Logo URL</label>
                        <input type="url" name="logoUrl" value={form.logoUrl || ''} onChange={handleChange} className="input-field" placeholder="https://..." />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                        <input type="text" name="address" value={form.address || ''} onChange={handleChange} className="input-field" placeholder="Full address..." />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                            <input type="tel" name="phone" value={form.phone || ''} onChange={handleChange} className="input-field" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                            <input type="email" name="email" value={form.email || ''} onChange={handleChange} className="input-field" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Website</label>
                            <input type="url" name="website" value={form.website || ''} onChange={handleChange} className="input-field" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Established Year</label>
                            <input type="number" name="establishedYear" value={form.establishedYear || ''} onChange={handleChange} className="input-field" placeholder="e.g. 1995" />
                        </div>
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-50 flex justify-end">
                    <button id="save-college-btn" type="submit" disabled={saving} className="btn-primary">
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CollegeInfoPage;
