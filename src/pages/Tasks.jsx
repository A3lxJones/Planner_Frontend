import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const typeColors = {
    PERSONAL: '#6366f1',
    APPOINTMENT: '#f59e0b',
    MEETING: '#3b82f6',
    REMINDER: '#10b981',
    DEADLINE: '#ef4444',
};

const recurrenceLabels = {
    DAILY: 'Daily',
    WEEKDAYS: 'Weekdays',
    WEEKLY: 'Weekly',
    BIWEEKLY: 'Biweekly',
    MONTHLY: 'Monthly',
};

export default function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [total, setTotal] = useState(0);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [monthEvents, setMonthEvents] = useState([]);

    // Filters
    const [filterStatus, setFilterStatus] = useState('');
    const [filterPriority, setFilterPriority] = useState('');

    // New task form
    const [showForm, setShowForm] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', priority: 'MEDIUM', dueDate: '', categoryId: '' });

    // Edit task
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');

    const loadTasks = useCallback(async () => {
        setLoading(true);
        try {
            const params = { limit: 100 };
            if (filterStatus) params.status = filterStatus;
            if (filterPriority) params.priority = filterPriority;

            const [tasksRes, catsRes] = await Promise.all([
                api.get('/tasks', { params }),
                api.get('/categories'),
            ]);
            setTasks(tasksRes.data.tasks);
            setTotal(tasksRes.data.total);
            setCategories(catsRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [filterStatus, filterPriority]);

    useEffect(() => { loadTasks(); }, [loadTasks]);

    // Load this month's events (expanded recurring)
    const loadMonthEvents = useCallback(async () => {
        try {
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth();
            const from = `${year}-${String(month + 1).padStart(2, '0')}-01`;
            const lastDay = new Date(year, month + 1, 0).getDate();
            const to = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
            const res = await api.get('/events', { params: { from, to } });
            setMonthEvents(res.data);
        } catch (err) {
            console.error(err);
        }
    }, []);

    useEffect(() => { loadMonthEvents(); }, [loadMonthEvents]);

    // Listen for quick-add from TopBar
    useEffect(() => {
        const handler = () => loadTasks();
        window.addEventListener('tasks-updated', handler);
        return () => window.removeEventListener('tasks-updated', handler);
    }, [loadTasks]);

    const addTask = async (e) => {
        e.preventDefault();
        if (!newTask.title.trim()) return;
        await api.post('/tasks', {
            title: newTask.title,
            priority: newTask.priority,
            dueDate: newTask.dueDate || undefined,
            categoryId: newTask.categoryId || undefined,
        });
        setNewTask({ title: '', priority: 'MEDIUM', dueDate: '', categoryId: '' });
        setShowForm(false);
        loadTasks();
    };

    const toggleTask = async (task) => {
        const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
        await api.put(`/tasks/${task.id}`, { status: newStatus });
        loadTasks();
    };

    const updateTaskStatus = async (task, status) => {
        await api.put(`/tasks/${task.id}`, { status });
        loadTasks();
    };

    const deleteTask = async (id) => {
        await api.delete(`/tasks/${id}`);
        loadTasks();
    };

    const startEdit = (task) => {
        setEditingId(task.id);
        setEditTitle(task.title);
    };

    const saveEdit = async (id) => {
        if (!editTitle.trim()) return;
        await api.put(`/tasks/${id}`, { title: editTitle });
        setEditingId(null);
        loadTasks();
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditTitle('');
    };

    const deleteEvent = async (id) => {
        await api.delete(`/events/${id}`);
        loadMonthEvents();
    };

    const excludeOccurrence = async (originalEventId, dateStr) => {
        await api.post(`/events/${originalEventId}/exclude`, { date: dateStr });
        loadMonthEvents();
    };

    const statusCounts = {
        all: total,
        TODO: tasks.filter(t => t.status === 'TODO').length,
        IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS').length,
        DONE: tasks.filter(t => t.status === 'DONE').length,
    };

    if (loading && tasks.length === 0) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" />
            </div>
        );
    }

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="mb-0 fw-semibold">
                        <i className="bi bi-list-task me-2 text-primary"></i>Tasks
                    </h5>
                    <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                        <i className={`bi ${showForm ? 'bi-x-lg' : 'bi-plus-lg'} me-1`}></i>
                        {showForm ? 'Cancel' : 'New Task'}
                    </button>
                </div>

                {/* Add Task Form */}
                {showForm && (
                    <div className="card widget-card mb-4">
                        <div className="card-body">
                            <form onSubmit={addTask}>
                                <div className="row g-3">
                                    <div className="col-12">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="What do you need to do?"
                                            value={newTask.title}
                                            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                            autoFocus
                                        />
                                    </div>
                                    <div className="col-sm-4">
                                        <label className="form-label small text-muted">Priority</label>
                                        <select
                                            className="form-select"
                                            value={newTask.priority}
                                            onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                        >
                                            <option value="LOW">Low</option>
                                            <option value="MEDIUM">Medium</option>
                                            <option value="HIGH">High</option>
                                            <option value="URGENT">Urgent</option>
                                        </select>
                                    </div>
                                    <div className="col-sm-4">
                                        <label className="form-label small text-muted">Due Date</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={newTask.dueDate}
                                            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-sm-4">
                                        <label className="form-label small text-muted">Category</label>
                                        <select
                                            className="form-select"
                                            value={newTask.categoryId}
                                            onChange={(e) => setNewTask({ ...newTask, categoryId: e.target.value })}
                                        >
                                            <option value="">None</option>
                                            {categories.map((c) => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-12">
                                        <button type="submit" className="btn btn-primary">
                                            <i className="bi bi-plus-lg me-1"></i>Add Task
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="d-flex gap-2 mb-4 flex-wrap">
                    <div className="btn-group btn-group-sm">
                        {[
                            { val: '', label: 'All' },
                            { val: 'TODO', label: 'To Do' },
                            { val: 'IN_PROGRESS', label: 'In Progress' },
                            { val: 'DONE', label: 'Done' },
                        ].map((f) => (
                            <button
                                key={f.val}
                                className={`btn ${filterStatus === f.val ? 'btn-primary' : 'btn-outline-secondary'}`}
                                onClick={() => setFilterStatus(f.val)}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                    <div className="btn-group btn-group-sm">
                        {[
                            { val: '', label: 'Any Priority' },
                            { val: 'URGENT', label: 'Urgent' },
                            { val: 'HIGH', label: 'High' },
                            { val: 'MEDIUM', label: 'Medium' },
                            { val: 'LOW', label: 'Low' },
                        ].map((f) => (
                            <button
                                key={f.val}
                                className={`btn ${filterPriority === f.val ? 'btn-primary' : 'btn-outline-secondary'}`}
                                onClick={() => setFilterPriority(f.val)}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Stats Row */}
                <div className="row g-3 mb-4">
                    <div className="col-6 col-md-3">
                        <div className="card widget-card p-3 text-center">
                            <div className="fs-3 fw-bold text-primary">{statusCounts.all}</div>
                            <div className="text-muted small">Total</div>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="card widget-card p-3 text-center">
                            <div className="fs-3 fw-bold" style={{ color: '#94a3b8' }}>{statusCounts.TODO}</div>
                            <div className="text-muted small">To Do</div>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="card widget-card p-3 text-center">
                            <div className="fs-3 fw-bold text-info">{statusCounts.IN_PROGRESS}</div>
                            <div className="text-muted small">In Progress</div>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="card widget-card p-3 text-center">
                            <div className="fs-3 fw-bold text-success">{statusCounts.DONE}</div>
                            <div className="text-muted small">Done</div>
                        </div>
                    </div>
                </div>

                {/* Task List */}
                <div className="card widget-card">
                    <div className="card-body p-0">
                        {tasks.length === 0 ? (
                            <div className="text-center py-5">
                                <i className="bi bi-inbox fs-1 text-muted"></i>
                                <p className="text-muted mt-2 mb-0">
                                    {filterStatus || filterPriority ? 'No tasks match your filters.' : 'No tasks yet. Add one above!'}
                                </p>
                            </div>
                        ) : (
                            <ul className="list-group list-group-flush">
                                {tasks.map((task) => (
                                    <li
                                        key={task.id}
                                        className="list-group-item d-flex align-items-center justify-content-between px-3 py-3"
                                    >
                                        <div className="d-flex align-items-center gap-3 flex-grow-1 me-3">
                                            <input
                                                type="checkbox"
                                                className="form-check-input flex-shrink-0"
                                                checked={task.status === 'DONE'}
                                                onChange={() => toggleTask(task)}
                                                style={{ width: 20, height: 20 }}
                                            />
                                            <div className="flex-grow-1">
                                                {editingId === task.id ? (
                                                    <div className="d-flex gap-2">
                                                        <input
                                                            type="text"
                                                            className="form-control form-control-sm"
                                                            value={editTitle}
                                                            onChange={(e) => setEditTitle(e.target.value)}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') saveEdit(task.id);
                                                                if (e.key === 'Escape') cancelEdit();
                                                            }}
                                                            autoFocus
                                                        />
                                                        <button className="btn btn-sm btn-success" onClick={() => saveEdit(task.id)}>
                                                            <i className="bi bi-check"></i>
                                                        </button>
                                                        <button className="btn btn-sm btn-outline-secondary" onClick={cancelEdit}>
                                                            <i className="bi bi-x"></i>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <span
                                                            className={`d-block ${task.status === 'DONE' ? 'text-decoration-line-through text-muted' : ''}`}
                                                            onDoubleClick={() => startEdit(task)}
                                                            style={{ cursor: 'pointer' }}
                                                        >
                                                            {task.title}
                                                        </span>
                                                        <div className="d-flex align-items-center gap-2 mt-1">
                                                            {task.dueDate && (
                                                                <small className="text-muted">
                                                                    <i className="bi bi-calendar3 me-1"></i>
                                                                    {new Date(task.dueDate).toLocaleDateString('en-US', {
                                                                        month: 'short', day: 'numeric',
                                                                    })}
                                                                </small>
                                                            )}
                                                            {task.category && (
                                                                <span className="d-flex align-items-center gap-1">
                                                                    <span
                                                                        className="category-dot"
                                                                        style={{ backgroundColor: task.category.color }}
                                                                    ></span>
                                                                    <small className="text-muted">{task.category.name}</small>
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="d-flex align-items-center gap-2 flex-shrink-0">
                                            <span className={`badge bg-${priorityColor(task.priority)}-subtle text-${priorityColor(task.priority)}`}>
                                                {task.priority}
                                            </span>
                                            {/* Status dropdown */}
                                            <div className="dropdown">
                                                <button
                                                    className="btn btn-sm btn-outline-secondary dropdown-toggle py-0 px-2"
                                                    data-bs-toggle="dropdown"
                                                >
                                                    {statusLabel(task.status)}
                                                </button>
                                                <ul className="dropdown-menu dropdown-menu-end">
                                                    {['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'].map((s) => (
                                                        <li key={s}>
                                                            <button
                                                                className={`dropdown-item ${task.status === s ? 'active' : ''}`}
                                                                onClick={() => updateTaskStatus(task, s)}
                                                            >
                                                                {statusLabel(s)}
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <button
                                                className="btn btn-sm btn-outline-secondary py-0 px-1"
                                                onClick={() => startEdit(task)}
                                                title="Edit"
                                            >
                                                <i className="bi bi-pencil"></i>
                                            </button>
                                            <button
                                                className="btn btn-sm btn-outline-danger py-0 px-1"
                                                onClick={() => deleteTask(task.id)}
                                                title="Delete"
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* Events Sidebar */}
            <div className="col-lg-4">
                <div className="card widget-card">
                    <div className="card-header border-0 pt-3">
                        <h6 className="mb-0 fw-semibold">
                            <i className="bi bi-calendar-event me-2 text-info"></i>
                            Events this month
                        </h6>
                    </div>
                    <div className="card-body pt-2">
                        {monthEvents.length === 0 ? (
                            <p className="text-muted small mb-0">No events this month.</p>
                        ) : (
                            <ul className="list-group list-group-flush">
                                {monthEvents.map((ev) => (
                                    <li key={ev.id} className="list-group-item d-flex justify-content-between align-items-start px-0 py-2">
                                        <div className="flex-grow-1 me-2">
                                            <div className="d-flex align-items-center gap-2">
                                                <span
                                                    className="d-inline-block rounded-circle flex-shrink-0"
                                                    style={{ width: 8, height: 8, backgroundColor: ev.category?.color || typeColors[ev.type] || '#6366f1' }}
                                                ></span>
                                                <span className="small fw-medium">{ev.title}</span>
                                                {(ev.recurrence || ev.isRecurrenceInstance) && (
                                                    <span className="badge bg-primary-subtle text-primary" style={{ fontSize: '0.6rem' }}>
                                                        {recurrenceLabels[ev.recurrence] || '🔁'}
                                                    </span>
                                                )}
                                            </div>
                                            <small className="text-muted ms-3">
                                                {new Date(ev.startAt).toLocaleDateString('en-US', {
                                                    weekday: 'short', month: 'short', day: 'numeric',
                                                    hour: '2-digit', minute: '2-digit',
                                                })}
                                            </small>
                                        </div>
                                        <div className="d-flex gap-1 flex-shrink-0">
                                            {ev.isRecurrenceInstance ? (
                                                <button
                                                    className="btn btn-sm btn-outline-warning py-0 px-1"
                                                    onClick={() => excludeOccurrence(ev.originalEventId, ev.occurrenceDate)}
                                                    title="Skip this occurrence"
                                                >
                                                    <i className="bi bi-x-circle"></i>
                                                </button>
                                            ) : null}
                                            <button
                                                className="btn btn-sm btn-outline-danger py-0 px-1"
                                                onClick={() => deleteEvent(ev.originalEventId || ev.id)}
                                                title={ev.isRecurrenceInstance ? 'Delete all occurrences' : 'Delete event'}
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function priorityColor(priority) {
    const map = { LOW: 'secondary', MEDIUM: 'primary', HIGH: 'warning', URGENT: 'danger' };
    return map[priority] || 'secondary';
}

function statusLabel(status) {
    const map = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done', CANCELLED: 'Cancelled' };
    return map[status] || status;
}
