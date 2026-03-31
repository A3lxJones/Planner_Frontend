import { NavLink, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const navItems = [
    { to: '/', icon: 'bi-list-task', label: 'Tasks' },
    { to: '/monthly', icon: 'bi-calendar-month', label: 'Monthly View' },
    { to: '/analytics', icon: 'bi-bar-chart-line', label: 'Analytics' },
    { to: '/settings', icon: 'bi-gear', label: 'Settings' },
];

export default function Sidebar({ open, onClose }) {
    const { user, logout } = useAuth();
    const location = useLocation();

    // Close sidebar on route change (mobile)
    useEffect(() => {
        onClose();
    }, [location.pathname]);

    return (
        <div className={`sidebar d-flex flex-column p-3 ${open ? 'open' : ''}`}>
            <div className="mb-4 px-2 d-flex align-items-center justify-content-between">
                <h5 className="text-white mb-0">
                    <i className="bi bi-journal-richtext me-2" style={{ color: 'var(--accent)' }}></i>
                    Life Planner
                </h5>
                <button className="sidebar-toggle text-white d-lg-none" onClick={onClose}>
                    <i className="bi bi-x-lg"></i>
                </button>
            </div>

            <nav className="nav flex-column flex-grow-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        className={({ isActive }) =>
                            `nav-link d-flex align-items-center gap-2 ${isActive ? 'active' : ''}`
                        }
                    >
                        <i className={`bi ${item.icon}`}></i>
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="border-top pt-3 mt-3">
                <div className="d-flex align-items-center gap-2 px-2 mb-2">
                    <div className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: 32, height: 32, fontSize: '0.85rem', color: '#fff', background: 'var(--accent)' }}>
                        {user?.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <small className="text-light">{user?.name}</small>
                </div>
                <button className="btn btn-sm btn-outline-light w-100 border-secondary" onClick={logout}>
                    <i className="bi bi-box-arrow-left me-1"></i>Log out
                </button>
            </div>
        </div>
    );
}
