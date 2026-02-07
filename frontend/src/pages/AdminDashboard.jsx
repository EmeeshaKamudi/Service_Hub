import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { Users, HardHat } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        providers: 0,
        customers: 0
    });
    const [pendingProviders, setPendingProviders] = useState([]);
    const [analytics, setAnalytics] = useState({
        userGrowth: [],
        categoryDistribution: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [providersRes, customersRes, analyticsRes] = await Promise.all([
                axios.get('http://localhost:8080/providers'),
                axios.get('http://localhost:8080/customers'),
                axios.get('http://localhost:8080/admin/analytics')
            ]);

            setStats({
                providers: providersRes.data.length,
                customers: customersRes.data.length
            });

            setAnalytics(analyticsRes.data);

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
            const providerRes = await axios.get(`http://localhost:8080/providers/${id}`);
            const provider = providerRes.data;

            await axios.put(`http://localhost:8080/providers/${id}`, {
                ...provider,
                adminApproved: true
            });

            fetchStats();
        } catch (error) {
            console.error("Error approving provider:", error);
        }
    };

    if (loading) {
        return <div style={{ color: 'var(--text-primary)', padding: '2rem', textAlign: 'center' }}>Loading dashboard...</div>;
    }

    return (
        <DashboardLayout title="Admin Dashboard" showSidebar={true}>
            {/* Top Stats Cards */}
            <div className="stats-grid" style={{ marginBottom: '1rem' }}>
                <div className="stat-card glass-panel" style={{ padding: '1rem' }}>
                    <div className="stat-icon">
                        <HardHat size={24} />
                    </div>
                    <div className="stat-info">
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0' }}>{stats.providers}</h3>
                        <p style={{ margin: '0' }}>Service Providers</p>
                    </div>
                </div>
                <div className="stat-card glass-panel" style={{ padding: '1rem' }}>
                    <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                        <Users size={24} />
                    </div>
                    <div className="stat-info">
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0' }}>{stats.customers}</h3>
                        <p style={{ margin: '0' }}>Customers</p>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="stats-grid" style={{ marginTop: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1rem' }}>
                {/* User Growth Chart */}
                <div className="glass-panel" style={{ padding: '1rem', minHeight: '300px' }}>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1.1rem' }}>User Growth (Last 30 Days)</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <LineChart
                            data={analytics.userGrowth}
                            margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                            <XAxis dataKey="month" stroke="var(--text-secondary)" tick={{ fontSize: 12 }} />
                            <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                            />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                            <Line type="monotone" dataKey="customers" name="Customers" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="providers" name="Providers" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Service Categories Pie Chart */}
                <div className="glass-panel" style={{ padding: '1rem', minHeight: '300px' }}>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1.1rem' }}>Provider Categories</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                            <Pie
                                data={analytics.categoryDistribution}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="count"
                                nameKey="category"
                            >
                                {analytics.categoryDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Pending Approvals Table */}
            <div className="glass-panel" style={{ marginTop: '1rem', padding: '1rem', flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)', fontSize: '1.1rem' }}>Pending Approvals</h3>
                <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: '300px' }}>
                    <table className="data-table" style={{ fontSize: '0.9rem' }}>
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
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-secondary)' }}>No pending approvals</td>
                                </tr>
                            ) : (
                                pendingProviders.map(provider => (
                                    <tr key={provider.id}>
                                        <td style={{ padding: '0.75rem' }}>{provider.name}</td>
                                        <td style={{ padding: '0.75rem' }}>{provider.category}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span className="badge badge-warning" style={{ fontSize: '0.75rem' }}>Pending</span>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <button
                                                className="btn-primary"
                                                onClick={() => handleApprove(provider.id)}
                                                style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}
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
