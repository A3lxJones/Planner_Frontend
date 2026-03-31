import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export default function DailyPlanner() {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [tasks, setTasks] = useState([]);
    const [entry, setEntry] = useState(null);
    const [newTask, setNewTask] = useState('');
    const [newPriority, setNewPriority] = useState('MEDIUM');
    const [reflection, setReflection] = useState('');
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');

    const loadDay = useCallback(async () => {
        const [tasksRes, entryRes, catsRes] = await Promise.all([
            api.get('/tasks', { params: { dueDate: date } }),
            api.get(`/daily-entries/${date}`).catch(() => ({ data: null })),
            api.get('/categories'),
        ]);
        setTasks(tasksRes.data.tasks);
        setEntry(entryRes.data);
        setReflection(entryRes.data?.reflection || '');
        setCategories(catsRes.data);
    }, [date]);

    useEffect(() => { loadDay(); }, [loadDay]);

    const addTask = async (e) => {
        e.preventDefault();
        if (!newTask.trim()) return;
        await api.post('/tasks', {
            title: newTask,
            dueDate: date,
            priority: newPriority,
            categoryId: selectedCategory || undefined,
        });
        setNewTask('');
        loadDay();
    };

    const toggleTask = async (task) => {
        const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
        await api.put(`/tasks/${task.id}`, { status: newStatus });
        loadDay();
    };

    const deleteTask = async (id) => {
        await api.delete(`/tasks/${id}`);
        loadDay();
    };

    const saveReflection = async () => {
        await api.put(`/daily-entries/${date}`, { reflection });
    };

    const changeDate = (offset) => {
        const d = new Date(date);
        d.setDate(d.getDate() + offset);
        setDate(d.toISOString().split('T')[0]);
    };

    const dayLabel = new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    });

    return (
        <div>
            {/* Date Navigation */}
            <div className="d-flex align-items-center gap-3 mb-4">
                <button className="btn btn-outline-secondary btn-sm" onClick={() => changeDate(-1)}>
                    <i className="bi bi-chevron-left"></i>
                </button>
                <div>
                    <h5 className="mb-0 fw-semibold">{dayLabel}</h5>
                    <input
                        type="date"
                        className="form-control form-control-sm mt-1"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        style={{ width: 160 }}
                    />
                </div>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => changeDate(1)}>
                    <i className="bi bi-chevron-right"></i>
                </button>
                <button
                    className="btn btn-sm btn-outline-primary ms-2"
                    onClick={() => setDate(new Date().toISOString().split('T')[0])}
                >
                    Today
                </button>
            </div>

            <div className="row g-4">
                {/* Tasks */}
                <div className="col-lg-7">
                    <div className="card widget-card">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">
                                <i className="bi bi-list-task me-2 text-primary"></i>Tasks
                            </h6>
                        </div>
                        <div className="card-body">
                            {/* Add task form */}
                            <form onSubmit={addTask} className="d-flex gap-2 mb-3">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Add a task..."
                                    value={newTask}
                                    onChange={(e) => setNewTask(e.target.value)}
                                />
                                <select
                                    className="form-select"
                                    style={{ width: 120 }}
                                    value={newPriority}
                                    onChange={(e) => setNewPriority(e.target.value)}
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="URGENT">Urgent</option>
                                </select>
                                <select
                                    className="form-select"
                                    style={{ width: 140 }}
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                >
                                    <option value="">No category</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                <button type="submit" className="btn btn-primary">
                                    <i className="bi bi-plus-lg"></i>
                                </button>
                            </form>

                            {/* Task list */}
                            {tasks.length === 0 ? (
                                <p className="text-muted">No tasks for this day.</p>
                            ) : (
                                <ul className="list-group list-group-flush">
                                    {tasks.map((task) => (
                                        <li
                                            key={task.id}
                                            className="list-group-item d-flex align-items-center justify-content-between px-0"
                                        >
                                            <div className="d-flex align-items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    checked={task.status === 'DONE'}
                                                    onChange={() => toggleTask(task)}
                                                />
                                                <span className={task.status === 'DONE' ? 'text-decoration-line-through text-muted' : ''}>
                                                    {task.title}
                                                </span>
                                                {task.category && (
                                                    <span
                                                        className="category-dot"
                                                        style={{ backgroundColor: task.category.color }}
                                                        title={task.category.name}
                                                    ></span>
                                                )}
                                                {task.timeBlock && (
                                                    <small className="text-muted">
                                                        <i className="bi bi-clock me-1"></i>{task.timeBlock}
                                                    </small>
                                                )}
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <span className={`badge bg-${priorityColor(task.priority)}-subtle text-${priorityColor(task.priority)}`}>
                                                    {task.priority}
                                                </span>
                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => deleteTask(task.id)}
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

                {/* Reflection / Notes */}
                <div className="col-lg-5">
                    <div className="card widget-card">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">
                                <i className="bi bi-journal-text me-2 text-info"></i>Daily Reflection
                            </h6>
                        </div>
                        <div className="card-body">
                            <textarea
                                className="form-control mb-2"
                                rows={8}
                                placeholder="How was your day? What went well? What could improve?"
                                value={reflection}
                                onChange={(e) => setReflection(e.target.value)}
                            ></textarea>
                            <button className="btn btn-sm btn-primary" onClick={saveReflection}>
                                Save Reflection
                            </button>
                        </div>
                    </div>

                    {/* Mood quick entry */}
                    <div className="card widget-card mt-4">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">
                                <i className="bi bi-emoji-smile me-2 text-warning"></i>Mood &amp; Energy
                            </h6>
                        </div>
                        <div className="card-body">
                            <QuickMood date={date} entry={entry} />
                        </div>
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

function QuickMood({ date, entry }) {
    const [mood, setMood] = useState(entry?.mood || null);
    const [energy, setEnergy] = useState(entry?.energy || null);
    const [focus, setFocus] = useState(entry?.focus || null);
    const moods = ['😞', '😕', '😐', '🙂', '😄'];

    useEffect(() => {
        setMood(entry?.mood || null);
        setEnergy(entry?.energy || null);
        setFocus(entry?.focus || null);
    }, [entry]);

    const save = async (field, value) => {
        try {
            await api.put(`/daily-entries/${date}`, { [field]: value });
            if (field === 'mood') setMood(value);
            if (field === 'energy') setEnergy(value);
            if (field === 'focus') setFocus(value);
        } catch (err) {
            console.error(err);
        }
    };

    const renderScale = (label, field, current) => (
        <div className="mb-3">
            <small className="text-muted">{label}</small>
            <div className="d-flex gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((v) => (
                    <button
                        key={v}
                        className={`btn btn-sm ${current === v ? 'btn-primary' : 'btn-outline-secondary'}`}
                        onClick={() => save(field, v)}
                    >
                        {v}
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <div>
            <div className="mb-3">
                <small className="text-muted">Mood</small>
                <div className="d-flex gap-2 mt-1">
                    {moods.map((emoji, i) => (
                        <div
                            key={i}
                            className={`mood-btn ${mood === i + 1 ? 'selected' : ''}`}
                            onClick={() => save('mood', i + 1)}
                        >
                            {emoji}
                        </div>
                    ))}
                </div>
            </div>
            {renderScale('Energy', 'energy', energy)}
            {renderScale('Focus', 'focus', focus)}
        </div>
    );
}
