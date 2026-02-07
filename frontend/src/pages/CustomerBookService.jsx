import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Star, Search } from 'lucide-react';

const CustomerBookService = () => {
    const [services, setServices] = useState([]);
    const [providers, setProviders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [showModal, setShowModal] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState(null);
    const [bookingData, setBookingData] = useState({ date: '', description: '' });
    const [searchQuery, setSearchQuery] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            // 1. Fetch Services (Categories)
            const servicesRes = await axios.get('http://localhost:8080/services');
            setServices(servicesRes.data);

            // 2. Fetch Providers (Only Approved)
            const providersRes = await axios.get('http://localhost:8080/providers');
            const approvedProviders = providersRes.data.filter(p => p.adminApproved);

            // 3. Fetch Ratings for each provider
            const providersWithRatings = await Promise.all(approvedProviders.map(async (provider) => {
                try {
                    const reviewRes = await axios.get(`http://localhost:8080/reviews/provider/${provider.id}`);
                    const reviews = reviewRes.data;
                    const avgRating = reviews.length > 0
                        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                        : null;
                    return { ...provider, rating: avgRating, reviewCount: reviews.length };
                } catch (err) {
                    console.error(`Failed to fetch reviews for provider ${provider.id}`, err);
                    return { ...provider, rating: null, reviewCount: 0 };
                }
            }));

            setProviders(providersWithRatings);

            // 4. Fetch Customers to find "Me"
            const customersRes = await axios.get('http://localhost:8080/customers');
            setCustomers(customersRes.data);
        };
        fetchData();
    }, []);

    const filteredProviders = providers.filter(p => {
        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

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
                <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                    <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        placeholder="Search provider by name..."
                        className="input-field"
                        style={{ width: '100%', paddingLeft: '3rem' }}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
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
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                <Star size={16} fill={provider.rating ? "#fbbf24" : "none"} stroke={provider.rating ? "#fbbf24" : "var(--text-secondary)"} />
                                <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>
                                    {provider.rating || 'New'}
                                </span>
                                {provider.rating && (
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        ({provider.reviewCount})
                                    </span>
                                )}
                            </div>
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
