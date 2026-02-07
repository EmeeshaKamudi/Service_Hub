import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, Star, MessageSquare } from 'lucide-react';

const CustomerDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('Credit Card');
    const { user } = useAuth();

    // Review State
    const [reviews, setReviews] = useState([]);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [currentCustomer, setCurrentCustomer] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Get all customers to find current customer
            const customersRes = await axios.get('http://localhost:8080/customers');
            setCustomers(customersRes.data);

            const foundCustomer = customersRes.data.find(c => c.email === user.username);
            setCurrentCustomer(foundCustomer);

            if (foundCustomer) {
                // Get all bookings and filter by current customer
                const bookingsRes = await axios.get('http://localhost:8080/bookings');
                const myBookings = bookingsRes.data.filter(b => b.customer?.id === foundCustomer.id);
                setBookings(myBookings);

                // Fetch existing reviews
                try {
                    const reviewsRes = await axios.get(`http://localhost:8080/reviews/customer/${foundCustomer.id}`);
                    setReviews(reviewsRes.data);
                } catch (reviewErr) {
                    console.error("Error fetching reviews:", reviewErr);
                    setReviews([]);
                }
            }

            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const handlePayClick = (booking) => {
        setSelectedBooking(booking);
        setShowPaymentModal(true);
    };

    const handleRejectClick = async (booking) => {
        if (!window.confirm('Are you sure you want to reject this booking? This action cannot be undone.')) {
            return;
        }

        try {
            // Update booking status to CANCELLED
            await axios.put(`http://localhost:8080/bookings/${booking.id}`, {
                ...booking,
                status: 'CANCELLED'
            });

            alert('Booking rejected successfully.');
            fetchData();
        } catch (err) {
            console.error(err);
            alert('Failed to reject booking. Please try again.');
        }
    };

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        try {
            // Create payment record
            await axios.post('http://localhost:8080/payments', {
                booking: { id: selectedBooking.id },
                amount: selectedBooking.price,
                paymentMethod: paymentMethod,
                paymentDate: new Date().toISOString(),
                status: 'COMPLETED'
            });

            // Update booking status to CONFIRMED (backend only uses status and price fields)
            await axios.put(`http://localhost:8080/bookings/${selectedBooking.id}`, {
                status: 'CONFIRMED'
            });

            alert('Payment successful!');
            setShowPaymentModal(false);
            fetchData();
        } catch (err) {
            console.error('Payment error:', err);
            if (err.response) {
                alert(`Payment failed: ${err.response.data || err.response.statusText}`);
            } else {
                alert('Payment failed. Please try again.');
            }
        }
    };

    const handleCompleteClick = async (booking) => {
        if (!window.confirm('Mark this booking as completed? This confirms the service has been fully delivered.')) {
            return;
        }

        try {
            await axios.put(`http://localhost:8080/bookings/${booking.id}`, {
                status: 'COMPLETED'
            });

            alert('Booking marked as completed!');
            fetchData();
        } catch (err) {
            console.error('Error completing booking:', err);
            alert('Failed to mark booking as completed. Please try again.');
        }
    };

    // Review Handlers
    const handleReviewClick = (booking) => {
        setSelectedBooking(booking);
        setReviewRating(5);
        setReviewComment('');
        setShowReviewModal(true);
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/reviews', {
                bookingId: selectedBooking.id,
                rating: reviewRating,
                comment: reviewComment
            });

            alert('Review submitted successfully!');
            setShowReviewModal(false);
            fetchData(); // Refresh reviews
        } catch (err) {
            console.error('Error submitting review:', err);
            alert('Failed to submit review. Please try again.');
        }
    };

    const hasReview = (bookingId) => {
        return reviews.some(r => r.booking?.id === bookingId);
    };

    const pendingPayment = bookings.filter(b => b.status === 'IN_PROGRESS' && b.price);
    const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED');
    const cancelledBookings = bookings.filter(b => b.status === 'CANCELLED');
    const completedBookings = bookings.filter(b => b.status === 'COMPLETED');

    return (
        <DashboardLayout title="Customer Dashboard" showSidebar={true}>
            {/* Stats */}
            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="stat-card glass-panel">
                    <div className="stat-info">
                        <h3>Pending Payment</h3>
                        <p className="stat-value">{pendingPayment.length}</p>
                    </div>
                </div>
                <div className="stat-card glass-panel">
                    <div className="stat-info">
                        <h3>Confirmed</h3>
                        <p className="stat-value">{confirmedBookings.length}</p>
                    </div>
                </div>
                <div className="stat-card glass-panel">
                    <div className="stat-info">
                        <h3>Completed</h3>
                        <p className="stat-value">{completedBookings.length}</p>
                    </div>
                </div>
                <div className="stat-card glass-panel">
                    <div className="stat-info">
                        <h3>Total Bookings</h3>
                        <p className="stat-value">{bookings.length}</p>
                    </div>
                </div>
            </div>

            {/* Bookings Ready for Payment */}
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Ready for Payment</h3>
                {loading ? (
                    <p>Loading...</p>
                ) : pendingPayment.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No bookings pending payment</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Service</th>
                                <th>Provider</th>
                                <th>Date</th>
                                <th>Price</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingPayment.map(booking => (
                                <tr key={booking.id}>
                                    <td>{booking.id}</td>
                                    <td>{booking.service?.serviceName}</td>
                                    <td>{booking.serviceProvider?.name}</td>
                                    <td>{new Date(booking.bookingDate).toLocaleString()}</td>
                                    <td>
                                        <span className="badge badge-success" style={{ fontSize: '1rem' }}>
                                            ${booking.price}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                className="btn-primary"
                                                onClick={() => handlePayClick(booking)}
                                                style={{ padding: '0.5rem 1rem' }}
                                            >
                                                Pay Now
                                            </button>
                                            <button
                                                className="btn-secondary"
                                                onClick={() => handleRejectClick(booking)}
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    background: '#dc3545',
                                                    color: 'white',
                                                    border: 'none'
                                                }}
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* All Bookings */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>My Bookings</h3>
                {loading ? (
                    <p>Loading...</p>
                ) : bookings.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No bookings yet</p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Service</th>
                                <th>Provider</th>
                                <th>Date</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map(booking => (
                                <tr key={booking.id}>
                                    <td>{booking.id}</td>
                                    <td>{booking.service?.serviceName}</td>
                                    <td>{booking.serviceProvider?.name}</td>
                                    <td>{new Date(booking.bookingDate).toLocaleString()}</td>
                                    <td>
                                        {booking.price ? (
                                            `$${booking.price}`
                                        ) : (
                                            <span className="badge badge-warning">Pending Quote</span>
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
                                    <td>
                                        {booking.status === 'CONFIRMED' && (
                                            <button
                                                className="btn-primary"
                                                onClick={() => handleCompleteClick(booking)}
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '0.5rem',
                                                    background: 'linear-gradient(135deg, #00b09b, #96c93d)',
                                                    border: 'none'
                                                }}
                                                title="Mark as Completed"
                                            >
                                                <CheckCircle size={18} />
                                                Complete
                                            </button>
                                        )}
                                        {booking.status === 'COMPLETED' && (
                                            hasReview(booking.id) ? (
                                                <span style={{ color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <Star size={18} fill="#fbbf24" /> Rated
                                                </span>
                                            ) : (
                                                <button
                                                    className="btn-secondary"
                                                    onClick={() => handleReviewClick(booking)}
                                                    style={{
                                                        padding: '0.5rem 1rem',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.5rem',
                                                        border: '1px solid var(--accent-color)',
                                                        color: 'var(--accent-color)',
                                                        background: 'transparent'
                                                    }}
                                                >
                                                    <MessageSquare size={16} /> Write Review
                                                </button>
                                            )
                                        )}
                                        {(booking.status === 'PENDING' || booking.status === 'CANCELLED') && (
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                                -
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Payment Modal */}
            {showPaymentModal && (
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
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Complete Payment</h3>
                        <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                            Booking #{selectedBooking?.id} - {selectedBooking?.service?.serviceName}
                        </p>
                        <div style={{
                            padding: '1rem',
                            background: 'var(--bg-secondary)',
                            borderRadius: '0.5rem',
                            marginBottom: '1.5rem'
                        }}>
                            <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                <strong>Provider:</strong> {selectedBooking?.serviceProvider?.name}
                            </p>
                            <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                <strong>Date:</strong> {new Date(selectedBooking?.bookingDate).toLocaleString()}
                            </p>
                            <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--accent-color)' }}>
                                Total: ${selectedBooking?.price}
                            </p>
                        </div>

                        <form onSubmit={handlePaymentSubmit}>
                            <div className="form-group">
                                <label style={{ fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                                    Payment Method
                                </label>
                                <select
                                    className="input-field"
                                    style={{ width: '100%', padding: '0.75rem' }}
                                    value={paymentMethod}
                                    onChange={e => setPaymentMethod(e.target.value)}
                                    required
                                >
                                    <option value="Credit Card">Credit Card</option>
                                    <option value="Debit Card">Debit Card</option>
                                    <option value="PayPal">PayPal</option>
                                    <option value="Cash">Cash</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn-primary full-width" style={{ padding: '0.75rem' }}>
                                    Confirm Payment
                                </button>
                                <button
                                    type="button"
                                    className="btn-secondary full-width"
                                    style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}
                                    onClick={() => setShowPaymentModal(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Review Modal */}
            {showReviewModal && (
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
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Write a Review</h3>
                        <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                            Share your experience with <strong>{selectedBooking?.serviceProvider?.name}</strong>.
                        </p>

                        <form onSubmit={handleReviewSubmit}>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label style={{ fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                                    Rating
                                </label>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            size={32}
                                            fill={star <= reviewRating ? "#fbbf24" : "none"}
                                            stroke={star <= reviewRating ? "#fbbf24" : "var(--text-secondary)"}
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => setReviewRating(star)}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label style={{ fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                                    Comment
                                </label>
                                <textarea
                                    className="input-field"
                                    style={{ width: '100%', padding: '0.75rem', minHeight: '100px', resize: 'vertical' }}
                                    value={reviewComment}
                                    onChange={e => setReviewComment(e.target.value)}
                                    placeholder="Tell us about your experience..."
                                    required
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn-primary full-width" style={{ padding: '0.75rem' }}>
                                    Submit Review
                                </button>
                                <button
                                    type="button"
                                    className="btn-secondary full-width"
                                    style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}
                                    onClick={() => setShowReviewModal(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default CustomerDashboard;
