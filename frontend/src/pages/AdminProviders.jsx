import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';

const AdminProviders = () => {
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', category: '', experienceYears: '', contactDetails: '' });
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        fetchProviders();
    }, []);

    const fetchProviders = async () => {
        try {
            const res = await axios.get('http://localhost:8080/providers');
            setProviders(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const approveProvider = async (id) => {
        try {
            const provider = providers.find(p => p.id === id);
            if (provider) {
                await axios.put(`http://localhost:8080/providers/${id}`, { ...provider, adminApproved: true });
                fetchProviders();
            }
        } catch (e) { console.error(e); }
    };

    const deleteProvider = async (id) => {
        if (window.confirm('Are you sure?')) {
            await axios.delete(`http://localhost:8080/providers/${id}`);
            fetchProviders();
        }
    };

    const handleEdit = (provider) => {
        setFormData({
            name: provider.name,
            category: provider.category,
            experienceYears: provider.experienceYears,
            contactDetails: provider.contactDetails
        });
        setEditId(provider.id);
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // We need to keep other fields like password, availabilityStatus etc if not handled by backend elegantly
            // But our backend update map logic does selective updates if fields are not null.
            // However, to be safe, we might want to pass existing object merged with new data
            // OR just the fields we want to update.
            // Our backend implementation: if (providerDetails.getName() != null) provider.setName(...)

            // fetching current object to preserve fields not in form
            const currentProvider = providers.find(p => p.id === editId);

            await axios.put(`http://localhost:8080/providers/${editId}`, {
                ...currentProvider,
                ...formData,
                // Ensure we don't accidentally unset something if backend overwrites.
                // The backend uses if != null checks so it should be fine.
            });

            fetchProviders();
            setShowForm(false);
            setEditId(null);
            setFormData({ name: '', category: '', experienceYears: '', contactDetails: '' });
        } catch (err) { console.error(err); }
    };

    return (
        <DashboardLayout title="Service Providers" showSidebar={true}>
            {showForm && (
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                    <h3>Edit Service Provider</h3>
                    <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Name</label>
                            <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
                        </div>
                        <div className="form-group">
                            <label>Category</label>
                            <input value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
                        </div>
                        <div className="form-group">
                            <label>Experience (Years)</label>
                            <input type="number" value={formData.experienceYears} onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
                        </div>
                        <div className="form-group">
                            <label>Contact Details (Email)</label>
                            <input value={formData.contactDetails} onChange={(e) => setFormData({ ...formData, contactDetails: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                            <button type="submit" className="btn-primary">Save Changes</button>
                            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Exp (Yrs)</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center' }}>Loading data...</td></tr>
                        ) : providers.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center' }}>No providers found.</td></tr>
                        ) : (
                            providers.map(p => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.name}</td>
                                    <td>{p.category}</td>
                                    <td>{p.experienceYears}</td>
                                    <td>
                                        <span className={`badge ${p.adminApproved ? 'badge-success' : 'badge-warning'}`}>
                                            {p.adminApproved ? 'Active' : 'Pending'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            {!p.adminApproved && <button className="btn-primary" onClick={() => approveProvider(p.id)} style={{ marginRight: '0' }}>Approve</button>}
                                            <button className="btn-secondary" onClick={() => handleEdit(p)}>Edit</button>
                                            <button className="btn-secondary" style={{ backgroundColor: 'var(--danger)', color: 'white' }} onClick={() => deleteProvider(p.id)}>Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </DashboardLayout>
    );
};

export default AdminProviders;
