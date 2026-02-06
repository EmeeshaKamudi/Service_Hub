import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axios from 'axios';
import './Auth.css';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '', // Map to contactDetails for provider if needed, or just email
        password: '',
        confirmPassword: '',
        contactNumber: '',
        address: '',
        role: 'CUSTOMER',
        // Provider specific
        category: '',
        experienceYears: 0
    });
    const [services, setServices] = useState([]);
    const [error, setError] = useState('');
    const { signup } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const res = await axios.get('http://localhost:8080/services');
                setServices(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchServices();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords don't match");
            return;
        }

        try {
            // Map form data to backend entity structure
            let payload = {};

            if (formData.role === 'CUSTOMER') {
                payload = {
                    name: formData.name,
                    email: formData.email,
                    contactNumber: formData.contactNumber,
                    address: formData.address,
                    password: formData.password
                };
            } else {
                payload = {
                    name: formData.name, // Using name as username/email for login in backend logic currently
                    category: formData.category,
                    contactDetails: formData.email, // Using email as contact details
                    experienceYears: parseInt(formData.experienceYears),
                    password: formData.password
                };
            }

            await signup(payload, formData.role);
            navigate('/login');
        } catch (err) {
            setError('Registration failed. Please try again.');
        }
    };

    return (
        <div className="layout">
            <Navbar />
            <div className="auth-container">
                <div className="auth-card glass-panel" style={{ maxWidth: '600px' }}>
                    <h2>Create Account</h2>
                    <p className="auth-subtitle">Join us as a Customer or Service Provider</p>

                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit} className="signup-form">
                        <div className="form-row">
                            <div className="form-group">
                                <label>Full Name</label>
                                <input name="name" value={formData.name} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Email / Contact</label>
                                <input name="email" value={formData.email} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Password</label>
                                <input type="password" name="password" value={formData.password} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Confirm Password</label>
                                <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>I want to</label>
                            <select name="role" value={formData.role} onChange={handleChange}>
                                <option value="CUSTOMER">Hire a Service (Customer)</option>
                                <option value="SERVICE_PROVIDER">Offer a Service (Provider)</option>
                            </select>
                        </div>

                        {formData.role === 'CUSTOMER' ? (
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input name="contactNumber" value={formData.contactNumber} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Address</label>
                                    <input name="address" value={formData.address} onChange={handleChange} required />
                                </div>
                            </div>
                        ) : (
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Service Category</label>
                                    <select name="category" value={formData.category} onChange={handleChange} required>
                                        <option value="">Select Category</option>
                                        {services.map(s => (
                                            <option key={s.id} value={s.serviceName}>{s.serviceName}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Experience (Years)</label>
                                    <input type="number" name="experienceYears" value={formData.experienceYears} onChange={handleChange} required min="0" />
                                </div>
                            </div>
                        )}

                        <button type="submit" className="btn-primary full-width" style={{ marginTop: '1rem' }}>Sign Up</button>
                    </form>

                    <p className="auth-footer">
                        Already have an account? <span onClick={() => navigate('/login')}>Login</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
