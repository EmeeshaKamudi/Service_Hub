import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CustomerBookService = () => {
    const [services, setServices] = useState([]);
    const [providers, setProviders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [showModal, setShowModal] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState(null);
    const [bookingData, setBookingData] = useState({ date: '', description: '' });
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            // 1. Fetch Services (Categories)
            const servicesRes = await axios.get('http://localhost:8080/services');
            setServices(servicesRes.data);

            // 2. Fetch Providers (Only Approved)
            const providersRes = await axios.get('http://localhost:8080/providers');
            setProviders(providersRes.data.filter(p => p.adminApproved)); // Ensure we only show approved

            // 3. Fetch Customers to find "Me"
            // In a better design, /me endpoint should return ID.
            const customersRes = await axios.get('http://localhost:8080/customers');
            setCustomers(customersRes.data);
        };
        fetchData();
    }, []);

    const filteredProviders = selectedCategory === 'All'
        ? providers
        : providers.filter(p => p.category === selectedCategory);

    const handleBookClick = (provider) => {
        setSelectedProvider(provider);
        setShowModal(true);
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        try {
            // Find current user object
            const currentUser = customers.find(c => c.email === user.username);
            if (!currentUser) {
                alert("User not found. Please relogin.");
                return;
            }

            // Find Service object matching provider category
            const service = services.find(s => s.serviceName === selectedProvider.category);

            if (!service) {
                alert(`No service definition found for category: ${selectedProvider.category}`);
                return;
            }

            const payload = {
                customer: { id: currentUser.id },
                serviceProvider: { id: selectedProvider.id },
                service: { id: service.id },
                bookingDate: bookingData.date,
                description: bookingData.description,
                status: 'PENDING'
            };

            await axios.post('http://localhost:8080/bookings', payload);
            alert('Booking created successfully!');
            setShowModal(false);
            setBookingData({ date: '', description: '' });
            navigate('/customer'); // Redirect to dashboard
        } catch (error) {
            console.error(error);
            alert('Failed to book service.');
        }
    };

    return (
        <DashboardLayout title="Book a Service" showSidebar={true}>
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h3>Select Category</h3>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                    <button
                        className="btn-secondary"
                        onClick={() => setSelectedCategory('All')}
                        style={selectedCategory === 'All' ? {
                            background: 'var(--accent-color)',
                            color: 'white',
                            border: '1px solid var(--accent-color)'
                        } : {}}
                    >
                        All
                    </button>
                    {services.map(s => (
                        <button
                            key={s.id}
                            className="btn-secondary"
                            onClick={() => setSelectedCategory(s.serviceName)}
                            style={selectedCategory === s.serviceName ? {
                                background: 'var(--accent-color)',
                                color: 'white',
                                border: '1px solid var(--accent-color)'
                            } : {}}
                        >
                            {s.serviceName}
                        </button>
                    ))}
                </div>
            </div>

            <div className="stats-grid">
                {filteredProviders.map(provider => (
                    <div key={provider.id} className="stat-card glass-panel" style={{ flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div>
                            <h3>{provider.name}</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{provider.category}</p>
                            <div className="badge badge-info" style={{ display: 'inline-block', marginBottom: '0.5rem' }}>
                                {provider.experienceYears} Years Exp.
                            </div>
                        </div>
                        <button
                            className="btn-primary full-width"
                            style={{ marginTop: '1rem' }}
                            onClick={() => handleBookClick(provider)}
                        >
                            Book Now
                        </button>
                    </div>
                ))}
            </div>

            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="glass-panel" style={{
                        padding: '2rem',
                        width: '90%',
                        maxWidth: '500px',
                        backgroundColor: 'var(--bg-card)',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                        border: '1px solid var(--border-color)'
                    }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Book {selectedProvider?.name}</h3>
                        <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>Service: <strong style={{ color: 'var(--text-primary)' }}>{selectedProvider?.category}</strong></p>

                        <form onSubmit={handleBookingSubmit}>
                            <div className="form-group">
                                <label style={{ fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>Date & Time</label>
                                <input
                                    type="datetime-local"
                                    className="input-field"
                                    style={{ width: '100%', padding: '0.75rem' }}
                                    value={bookingData.date}
                                    onChange={e => setBookingData({ ...bookingData, date: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group" style={{ marginTop: '1rem' }}>
                                <label style={{ fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>Description / Issue Details</label>
                                <textarea
                                    className="input-field"
                                    style={{ width: '100%', padding: '0.75rem', minHeight: '100px', resize: 'vertical' }}
                                    value={bookingData.description}
                                    onChange={e => setBookingData({ ...bookingData, description: e.target.value })}
                                    placeholder="Describe the issue or service needed..."
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn-primary full-width" style={{ padding: '0.75rem' }}>Confirm Booking</button>
                                <button type="button" className="btn-secondary full-width" style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }} onClick={() => setShowModal(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default CustomerBookService;
