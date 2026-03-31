import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

export default function TopBar({ onToggleSidebar }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [showQuickAdd, setShowQuickAdd] = useState(false);
    const [quickTitle, setQuickTitle] = useState('');
    const [quickPriority, setQuickPriority] = useState('MEDIUM');
    const [saving, setSaving] = useState(false);

    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    const quickAddTask = async (e) => {
        e.preventDefault();
        if (!quickTitle.trim()) return;
        setSaving(true);
        try {
            await api.post('/tasks', { title: quickTitle, priority: quickPriority });
            setQuickTitle('');
            setQuickPriority('MEDIUM');
            setShowQuickAdd(false);
            navigate('/');  // navigate to tasks page to see new task
            window.dispatchEvent(new Event('tasks-updated'));  // signal refresh
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <div className="topbar px-4 py-3 d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-3">
                    <button className="sidebar-toggle" onClick={onToggleSidebar}>
                        <i className="bi bi-list"></i>
                    </button>
                    <div>
                        <h5 className="mb-0 fw-semibold">Welcome back, {user?.name?.split(' ')[0]}</h5>
                        <small className="text-muted">{today}</small>
                    </div>
                </div>
                <div className="d-flex align-items-center gap-2">
                    <button
                        className="btn btn-sm btn-primary"
                        onClick={() => setShowQuickAdd(true)}
                    >
                        <i className="bi bi-plus-lg me-1"></i><span className="d-none d-sm-inline">Quick Add</span>
                    </button>
                </div>
            </div>

            {/* Quick Add Modal */}
            {showQuickAdd && (
                <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <form onSubmit={quickAddTask}>
                                <div className="modal-header">
                                    <h5 className="modal-title">Quick Add Task</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowQuickAdd(false)}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Task</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="What do you need to do?"
                                            value={quickTitle}
                                            onChange={(e) => setQuickTitle(e.target.value)}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Priority</label>
                                        <select
                                            className="form-select"
                                            value={quickPriority}
                                            onChange={(e) => setQuickPriority(e.target.value)}
                                        >
                                            <option value="LOW">Low</option>
                                            <option value="MEDIUM">Medium</option>
                                            <option value="HIGH">High</option>
                                            <option value="URGENT">Urgent</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowQuickAdd(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary" disabled={saving}>
                                        {saving ? 'Adding...' : 'Add Task'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
