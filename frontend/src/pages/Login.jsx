import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Auth.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            if (user.role === 'ADMIN') navigate('/admin');
            else if (user.role === 'SERVICE_PROVIDER') navigate('/provider');
            else navigate('/customer');
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await login(email, password);
        } catch (err) {
            setError('Invalid credentials. Please try again.');
        }
    };

    return (
        <div className="layout">
            <Navbar />
            <div className="auth-container">
                <div className="auth-card glass-panel">
                    <h2>Welcome Back</h2>
                    <p className="auth-subtitle">Login to access your account</p>

                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="text" // using text to allow admin username strictly for this example as per Java logic, but usually email
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" className="btn-primary full-width">Login</button>
                    </form>

                    <p className="auth-footer">
                        Don't have an account? <span onClick={() => navigate('/signup')}>Sign up</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
