import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ background: 'linear-gradient(135deg, #0a0f1e 0%, #111d3a 50%, #0e1225 100%)' }}>
            <div className="card widget-card" style={{ maxWidth: 420, width: '100%' }}>
                <div className="card-body p-4">
                    <div className="text-center mb-4">
                        <h3 className="fw-bold">
                            <i className="bi bi-journal-richtext text-primary me-2"></i>Life Planner
                        </h3>
                        <p className="text-muted">Sign in to your account</p>
                    </div>

                    {error && <div className="alert alert-danger py-2">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                className="form-control"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                className="form-control"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary w-100"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="spinner-border spinner-border-sm me-1"></span>
                            ) : null}
                            Sign In
                        </button>
                    </form>

                    <p className="text-center mt-3 mb-0">
                        <small>
                            Don&apos;t have an account? <Link to="/signup">Sign up</Link>
                        </small>
                    </p>
                </div>
            </div>
        </div>
    );
}
