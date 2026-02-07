import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import '../components/Dashboard.css';
import { Star, MessageSquare, User } from 'lucide-react';

const ProviderReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ average: 0, total: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } });

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            // Get current provider
            const providerRes = await axios.get('http://localhost:8080/providers/me');
            const provider = providerRes.data;

            // Get reviews
            const reviewsRes = await axios.get(`http://localhost:8080/reviews/provider/${provider.id}`);
            const fetchedReviews = reviewsRes.data;

            setReviews(fetchedReviews);
            calculateStats(fetchedReviews);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching reviews:', err);
            setLoading(false);
        }
    };

    const calculateStats = (reviews) => {
        if (reviews.length === 0) {
            setStats({ average: 0, total: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } });
            return;
        }

        const total = reviews.length;
        const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
        const average = (sum / total).toFixed(1);

        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        reviews.forEach(r => {
            if (distribution[r.rating] !== undefined) {
                distribution[r.rating]++;
            }
        });

        setStats({ average, total, distribution });
    };

    return (
        <DashboardLayout title="Client Reviews" showSidebar={true}>
            {/* Stats Overview */}
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3rem', flexWrap: 'wrap' }}>
                    <div style={{ textAlign: 'center' }}>
                        <h2 style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: 1 }}>
                            {stats.average}
                        </h2>
                        <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center', margin: '0.5rem 0' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    size={20}
                                    fill={star <= Math.round(stats.average) ? "#fbbf24" : "none"}
                                    stroke={star <= Math.round(stats.average) ? "#fbbf24" : "var(--text-secondary)"}
                                />
                            ))}
                        </div>
                        <p style={{ color: 'var(--text-secondary)' }}>Based on {stats.total} reviews</p>
                    </div>

                    <div style={{ flex: 1, minWidth: '300px' }}>
                        {[5, 4, 3, 2, 1].map(rating => (
                            <div key={rating} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                <span style={{ width: '20px', fontWeight: 'bold' }}>{rating}</span>
                                <Star size={16} fill="var(--text-secondary)" stroke="none" />
                                <div style={{ flex: 1, height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                                    <div style={{
                                        width: `${(stats.distribution[rating] / stats.total) * 100}%`,
                                        height: '100%',
                                        background: '#fbbf24',
                                        transition: 'width 0.5s ease-out'
                                    }} />
                                </div>
                                <span style={{ width: '30px', textAlign: 'right', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    {stats.distribution[rating]}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Reviews List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {loading ? (
                    <p>Loading reviews...</p>
                ) : reviews.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                        <MessageSquare size={48} color="var(--text-secondary)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <h3>No Reviews Yet</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>You haven't received any reviews from clients yet.</p>
                    </div>
                ) : (
                    reviews.map(review => (
                        <div key={review.id} className="glass-panel" style={{ padding: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '50%',
                                        background: 'var(--bg-secondary)', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        <User size={20} color="var(--text-secondary)" />
                                    </div>
                                    <div>
                                        <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>
                                            {review.customer?.name || review.customer?.username || 'Client'}
                                        </h4>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.25rem' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            size={16}
                                            fill={star <= review.rating ? "#fbbf24" : "none"}
                                            stroke={star <= review.rating ? "#fbbf24" : "var(--text-secondary)"}
                                        />
                                    ))}
                                </div>
                            </div>
                            <p style={{ color: 'var(--text-primary)', lineHeight: '1.6' }}>
                                "{review.comment}"
                            </p>
                            <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                Service: {review.booking?.service?.serviceName}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </DashboardLayout>
    );
};

export default ProviderReviews;
