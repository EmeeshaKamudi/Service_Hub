import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';

const AdminServices = () => {
    const [services, setServices] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ serviceName: '', description: '' });
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            const res = await axios.get('http://localhost:8080/services');
            setServices(res.data);
        } catch (err) { console.error(err); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await axios.put(`http://localhost:8080/services/${editId}`, formData);
            } else {
                await axios.post('http://localhost:8080/services', formData);
            }
            fetchServices();
            setShowForm(false);
            setFormData({ serviceName: '', description: '' });
            setEditId(null);
        } catch (err) { console.error(err); }
    };

    const handleEdit = (service) => {
        setFormData({ serviceName: service.serviceName, description: service.description });
        setEditId(service.id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this service?')) {
            await axios.delete(`http://localhost:8080/services/${id}`);
            fetchServices();
        }
    };

    return (
        <DashboardLayout title="Services Management" showSidebar={true}>
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                <button className="btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); setFormData({ serviceName: '', description: '' }); }}>
                    {showForm ? 'Cancel' : 'Add New Service'}
                </button>

                {showForm && (
                    <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Service Name</label>
                            <input value={formData.serviceName} onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })} required className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
                        </div>

                        <button type="submit" className="btn-primary">Save Service</button>
                    </form>
                )}
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {services.map(s => (
                            <tr key={s.id}>
                                <td>{s.id}</td>
                                <td>{s.serviceName}</td>
                                <td>{s.description}</td>
                                <td>
                                    <button className="btn-secondary" onClick={() => handleEdit(s)} style={{ marginRight: '0.5rem' }}>Edit</button>
                                    <button className="btn-secondary" style={{ backgroundColor: 'var(--danger)', color: 'white' }} onClick={() => handleDelete(s.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </DashboardLayout>
    );
};

export default AdminServices;
