import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        providers: 0,
        customers: 0
    });
    const [pendingProviders, setPendingProviders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [providersRes, customersRes] = await Promise.all([
                axios.get('http://localhost:8080/providers'),
                axios.get('http://localhost:8080/customers')
            ]);

            setStats({
                providers: providersRes.data.length,
                customers: customersRes.data.length
            });

            // Filter pending providers (assuming 'active' is false for pending)
            // If the entity doesn't have 'active', this filter might need adjustment.
            // Based on previous files viewed, ServiceProvider has 'active' (boolean).
            const pending = providersRes.data.filter(p => !p.adminApproved);
            setPendingProviders(pending);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching stats:", error);
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            // Fetch the provider first to get current details
            // Ideally backend should provide a PATCH or specific approve endpoint
            const providerRes = await axios.get(`http://localhost:8080/providers/${id}`);
            const provider = providerRes.data;

            // Set adminApproved to true
            await axios.put(`http://localhost:8080/providers/${id}`, {
                ...provider,
                adminApproved: true
            });

            // Refresh stats
            fetchStats();
        } catch (error) {
            console.error("Error approving provider:", error);
        }
    };

    if (loading) {
        return <div style={{ color: 'white', padding: '2rem', textAlign: 'center' }}>Loading dashboard...</div>;
    }

    return (
        <DashboardLayout title="Admin Dashboard" showSidebar={true}>
            <div className="stats-grid">
                <div className="stat-card glass-panel">
                    <div className="stat-value">{stats.providers}</div>
                    <div className="stat-label">Service Providers</div>
                </div>
                <div className="stat-card glass-panel">
                    <div className="stat-value">{stats.customers}</div>
                    <div className="stat-label">Customers</div>
                </div>
            </div>

            <div className="glass-panel" style={{ marginTop: '2rem', padding: '1.5rem' }}>
                <h3>Pending Approvals (Providers)</h3>
                <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Category</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingProviders.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center' }}>No pending approvals</td>
                                </tr>
                            ) : (
                                pendingProviders.map(provider => (
                                    <tr key={provider.id}>
                                        <td>{provider.name}</td>
                                        <td>{provider.category}</td>
                                        <td>
                                            <span className="badge badge-warning">Pending</span>
                                        </td>
                                        <td>
                                            <button
                                                className="btn-primary"
                                                onClick={() => handleApprove(provider.id)}
                                            >
                                                Approve
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminDashboard;
