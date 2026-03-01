import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import { toast } from 'react-toastify';
import { FaRecycle } from 'react-icons/fa';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await loginUser(formData);
            login(data);
            toast.success('Login successful!');
            navigate(data.role === 'admin' ? '/admin' : '/');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-logo">
                    <span className="logo-circle"><FaRecycle /></span>
                </div>
                <h2>Welcome Back</h2>
                <p className="auth-subtitle">Sign in to Smart City Waste Intelligence System</p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            className="form-control"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Sign Up</Link>
                </p>

                <div className="smart-city-positioning" style={{ marginTop: '20px', padding: '15px', backgroundColor: 'var(--bg-light)', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <h4 style={{ marginBottom: '8px', color: 'var(--primary)' }}>AI-Powered Smart City Waste Intelligence Platform</h4>
                    <p style={{ marginBottom: '10px' }}>This system enables real-time waste reporting, AI-based classification, geo-tagged resolution tracking, and scalable integration with city surveillance infrastructure.</p>
                    <h5 style={{ marginBottom: '5px', fontSize: '0.8rem' }}>Future Scope:</h5>
                    <ul style={{ paddingLeft: '20px', margin: 0 }}>
                        <li>Integration with Smart CCTV</li>
                        <li>Real-time worker allocation system</li>
                        <li>Multi-zone city deployment</li>
                        <li>Smart segregation analytics</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Login;
