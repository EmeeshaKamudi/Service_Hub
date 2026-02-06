import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';
import { useNavigate } from 'react-router-dom';

const ProviderDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentProvider, setCurrentProvider] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Get current provider using /me endpoint
            const providerRes = await axios.get('http://localhost:8080/providers/me');
            const provider = providerRes.data;
            setCurrentProvider(provider);

            // Get all bookings and filter by current provider
            const bookingsRes = await axios.get('http://localhost:8080/bookings');
            const myBookings = bookingsRes.data.filter(b => b.serviceProvider?.id === provider.id);
            setBookings(myBookings);

            setLoading(false);
        } catch (err) {
            console.error('Error fetching data:', err);
            setLoading(false);
        }
    };

    const pendingBookings = bookings.filter(b => b.status === 'PENDING');
    const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED');
    const completedBookings = bookings.filter(b => b.status === 'COMPLETED');
    const recentBookings = bookings.slice(0, 5);

    return (
        <DashboardLayout title="Provider Dashboard" showSidebar={true}>
            {/* Debug Info */}
            {!loading && !currentProvider && (
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', background: '#ff000020', border: '1px solid #ff0000' }}>
                    <h3 style={{ color: '#ff0000' }}>⚠️ Provider Not Found</h3>
                    <p style={{ fontSize: '0.9rem', marginTop: '1rem' }}>
                        Unable to load provider information. Please try logging out and logging in again.
                    </p>
                </div>
            )}

            {/* Stats Cards */}
            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="stat-card glass-panel">
                    <div className="stat-info">
                        <h3>Pending Bookings</h3>
                        <p className="stat-value">{pendingBookings.length}</p>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                            Need price assignment
                        </p>
                    </div>
                </div>
                <div className="stat-card glass-panel">
                    <div className="stat-info">
                        <h3>Confirmed Bookings</h3>
                        <p className="stat-value">{confirmedBookings.length}</p>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                            Paid and scheduled
                        </p>
                    </div>
                </div>
                <div className="stat-card glass-panel">
                    <div className="stat-info">
                        <h3>Completed</h3>
                        <p className="stat-value">{completedBookings.length}</p>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                            Total completed
                        </p>
                    </div>
                </div>
                <div className="stat-card glass-panel">
                    <div className="stat-info">
                        <h3>Total Bookings</h3>
                        <p className="stat-value">{bookings.length}</p>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                            All time
                        </p>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Quick Actions</h3>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <button
                        className="btn-primary"
                        onClick={() => navigate('/provider/bookings')}
                        style={{ padding: '0.75rem 1.5rem' }}
                    >
                        View All Bookings
                    </button>
                    {pendingBookings.length > 0 && (
                        <button
                            className="btn-secondary"
                            onClick={() => navigate('/provider/bookings')}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'var(--accent-color)',
                                color: 'white'
                            }}
                        >
                            Assign Prices ({pendingBookings.length})
                        </button>
                    )}
                </div>
            </div>

            {/* Recent Bookings */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Recent Bookings</h3>
                {loading ? (
                    <p>Loading...</p>
                ) : recentBookings.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                            No bookings yet
                        </p>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            Bookings will appear here once customers book your services
                        </p>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Customer</th>
                                <th>Service</th>
                                <th>Date</th>
                                <th>Price</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentBookings.map(booking => (
                                <tr key={booking.id}>
                                    <td>{booking.id}</td>
                                    <td>{booking.customer?.name}</td>
                                    <td>{booking.service?.serviceName}</td>
                                    <td>{new Date(booking.bookingDate).toLocaleString()}</td>
                                    <td>
                                        {booking.price ? (
                                            `$${booking.price}`
                                        ) : (
                                            <span className="badge badge-warning">Not Set</span>
                                        )}
                                    </td>
                                    <td>
                                        <span className={`badge ${booking.status === 'COMPLETED' ? 'badge-success' :
                                            booking.status === 'CONFIRMED' ? 'badge-info' :
                                                booking.status === 'CANCELLED' ? 'badge-danger' : 'badge-warning'
                                            }`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </DashboardLayout>
    );
};

export default ProviderDashboard;
