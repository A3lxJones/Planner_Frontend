import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function Settings() {
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [timezone, setTimezone] = useState('');
    const [categories, setCategories] = useState([]);
    const [newCatName, setNewCatName] = useState('');
    const [newCatColor, setNewCatColor] = useState('#6366f1');
    const [message, setMessage] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [passwordMessage, setPasswordMessage] = useState('');

    useEffect(() => {
        if (user) {
            setName(user.name);
            setTimezone(user.timezone || 'UTC');
        }
        loadCategories();
    }, [user]);

    const loadCategories = async () => {
        const { data } = await api.get('/categories');
        setCategories(data);
    };

    const saveProfile = async (e) => {
        e.preventDefault();
        try {
            await api.put('/profile', { name, timezone });
            setMessage('Profile updated!');
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            setMessage('Failed to update profile');
        }
    };

    const changePassword = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.put('/profile/password', { currentPassword, newPassword });
            setPasswordMessage(data.message);
            setCurrentPassword('');
            setNewPassword('');
        } catch (err) {
            setPasswordMessage(err.response?.data?.error || 'Password change failed');
        }
    };

    const addCategory = async (e) => {
        e.preventDefault();
        if (!newCatName.trim()) return;
        await api.post('/categories', { name: newCatName, color: newCatColor });
        setNewCatName('');
        loadCategories();
    };

    const deleteCategory = async (id) => {
        await api.delete(`/categories/${id}`);
        loadCategories();
    };

    const timezones = Intl.supportedValuesOf('timeZone');

    return (
        <div>
            <h5 className="mb-4 fw-semibold">
                <i className="bi bi-gear me-2"></i>Settings
            </h5>

            <div className="row g-4">
                {/* Profile */}
                <div className="col-lg-6">
                    <div className="card widget-card">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">Profile</h6>
                        </div>
                        <div className="card-body">
                            {message && <div className="alert alert-info py-2">{message}</div>}
                            <form onSubmit={saveProfile}>
                                <div className="mb-3">
                                    <label className="form-label">Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={user?.email || ''}
                                        disabled
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Timezone</label>
                                    <select
                                        className="form-select"
                                        value={timezone}
                                        onChange={(e) => setTimezone(e.target.value)}
                                    >
                                        {timezones.map((tz) => (
                                            <option key={tz} value={tz}>{tz}</option>
                                        ))}
                                    </select>
                                </div>
                                <button type="submit" className="btn btn-primary">Save</button>
                            </form>
                        </div>
                    </div>

                    {/* Change Password */}
                    <div className="card widget-card mt-4">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">Change Password</h6>
                        </div>
                        <div className="card-body">
                            {passwordMessage && <div className="alert alert-info py-2">{passwordMessage}</div>}
                            <form onSubmit={changePassword}>
                                <div className="mb-3">
                                    <label className="form-label">Current Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">New Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        minLength={8}
                                    />
                                </div>
                                <button type="submit" className="btn btn-warning">Change Password</button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Categories */}
                <div className="col-lg-6">
                    <div className="card widget-card">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">Life Categories</h6>
                        </div>
                        <div className="card-body">
                            <form onSubmit={addCategory} className="d-flex gap-2 mb-3">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Category name..."
                                    value={newCatName}
                                    onChange={(e) => setNewCatName(e.target.value)}
                                />
                                <input
                                    type="color"
                                    className="form-control form-control-color"
                                    value={newCatColor}
                                    onChange={(e) => setNewCatColor(e.target.value)}
                                />
                                <button type="submit" className="btn btn-primary">
                                    <i className="bi bi-plus-lg"></i>
                                </button>
                            </form>

                            {categories.length === 0 ? (
                                <p className="text-muted">No categories.</p>
                            ) : (
                                <ul className="list-group list-group-flush">
                                    {categories.map((cat) => (
                                        <li key={cat.id} className="list-group-item d-flex align-items-center justify-content-between px-0">
                                            <div className="d-flex align-items-center gap-2">
                                                <span
                                                    className="category-dot"
                                                    style={{ backgroundColor: cat.color }}
                                                ></span>
                                                <span>{cat.name}</span>
                                            </div>
                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => deleteCategory(cat.id)}
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
