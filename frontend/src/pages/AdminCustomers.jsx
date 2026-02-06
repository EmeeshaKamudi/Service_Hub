import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', contactNumber: '', address: '' });
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await axios.get('http://localhost:8080/customers');
            setCustomers(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const deleteCustomer = async (id) => {
        if (window.confirm('Are you sure?')) {
            await axios.delete(`http://localhost:8080/customers/${id}`);
            fetchCustomers();
        }
    }

    const handleEdit = (customer) => {
        setFormData({
            name: customer.name,
            email: customer.email,
            contactNumber: customer.contactNumber,
            address: customer.address
        });
        setEditId(customer.id);
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:8080/customers/${editId}`, formData);
            fetchCustomers();
            setShowForm(false);
            setEditId(null);
            setFormData({ name: '', email: '', contactNumber: '', address: '' });
        } catch (err) { console.error(err); }
    };

    return (
        <DashboardLayout title="Customers" showSidebar={true}>
            {showForm && (
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                    <h3>Edit Customer</h3>
                    <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Name</label>
                            <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
                        </div>
                        <div className="form-group">
                            <label>Contact Number</label>
                            <input value={formData.contactNumber} onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
                        </div>
                        <div className="form-group">
                            <label>Address</label>
                            <input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }} />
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
                            <th>Email</th>
                            <th>Contact</th>
                            <th>Address</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center' }}>Loading data...</td></tr>
                        ) : customers.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center' }}>No customers found.</td></tr>
                        ) : (
                            customers.map(c => (
                                <tr key={c.id}>
                                    <td>{c.id}</td>
                                    <td>{c.name}</td>
                                    <td>{c.email}</td>
                                    <td>{c.contactNumber}</td>
                                    <td>{c.address}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="btn-primary" onClick={() => handleEdit(c)}>Edit</button>
                                            <button className="btn-secondary" style={{ backgroundColor: 'var(--danger)', color: 'white' }} onClick={() => deleteCustomer(c.id)}>Delete</button>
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

export default AdminCustomers;
