import { useState, useEffect } from 'react';
import api from '../services/api';

export default function HabitTracker() {
    const [habits, setHabits] = useState([]);
    const [newHabit, setNewHabit] = useState('');
    const [newRecurrence, setNewRecurrence] = useState('daily');
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [dateRange, setDateRange] = useState(getLast7Days());

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [habitsRes, catsRes] = await Promise.all([
            api.get('/habits'),
            api.get('/categories'),
        ]);
        setHabits(habitsRes.data);
        setCategories(catsRes.data);

        // Load logs for each habit
        const habitsWithLogs = await Promise.all(
            habitsRes.data.map(async (habit) => {
                const logsRes = await api.get(`/habits/${habit.id}/logs`, {
                    params: { from: dateRange[0], to: dateRange[dateRange.length - 1] },
                });
                return { ...habit, logs: logsRes.data };
            })
        );
        setHabits(habitsWithLogs);
    };

    const addHabit = async (e) => {
        e.preventDefault();
        if (!newHabit.trim()) return;
        await api.post('/habits', {
            name: newHabit,
            recurrenceRule: newRecurrence,
            categoryId: selectedCategory || undefined,
        });
        setNewHabit('');
        loadData();
    };

    const toggleLog = async (habitId, date) => {
        const habit = habits.find((h) => h.id === habitId);
        const existing = habit?.logs?.find(
            (l) => new Date(l.date).toISOString().split('T')[0] === date
        );
        const completed = !existing?.completed;
        await api.post(`/habits/${habitId}/log`, { date, completed });
        loadData();
    };

    const deleteHabit = async (id) => {
        await api.delete(`/habits/${id}`);
        loadData();
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="mb-0 fw-semibold">
                    <i className="bi bi-check2-circle me-2 text-success"></i>Habit Tracker
                </h5>
            </div>

            {/* Add habit */}
            <div className="card widget-card mb-4">
                <div className="card-body">
                    <form onSubmit={addHabit} className="d-flex gap-2">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="New habit name..."
                            value={newHabit}
                            onChange={(e) => setNewHabit(e.target.value)}
                        />
                        <select
                            className="form-select"
                            style={{ width: 140 }}
                            value={newRecurrence}
                            onChange={(e) => setNewRecurrence(e.target.value)}
                        >
                            <option value="daily">Daily</option>
                            <option value="weekdays">Weekdays</option>
                            <option value="weekly">Weekly</option>
                        </select>
                        <select
                            className="form-select"
                            style={{ width: 150 }}
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="">No category</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <button type="submit" className="btn btn-primary">
                            <i className="bi bi-plus-lg me-1"></i>Add
                        </button>
                    </form>
                </div>
            </div>

            {/* Habit Grid */}
            <div className="card widget-card">
                <div className="card-body">
                    {habits.length === 0 ? (
                        <p className="text-muted">No habits yet. Add one above!</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-sm align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th style={{ minWidth: 200 }}>Habit</th>
                                        {dateRange.map((date) => (
                                            <th key={date} className="text-center" style={{ minWidth: 50 }}>
                                                <div className="small text-muted">
                                                    {new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })}
                                                </div>
                                                <div className="small">
                                                    {new Date(date + 'T12:00:00').getDate()}
                                                </div>
                                            </th>
                                        ))}
                                        <th className="text-center">Streak</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {habits.map((habit) => (
                                        <tr key={habit.id}>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    {habit.category && (
                                                        <span
                                                            className="category-dot"
                                                            style={{ backgroundColor: habit.category.color }}
                                                        ></span>
                                                    )}
                                                    <span className="fw-medium">{habit.name}</span>
                                                    <small className="text-muted">({habit.recurrenceRule})</small>
                                                </div>
                                            </td>
                                            {dateRange.map((date) => {
                                                const log = habit.logs?.find(
                                                    (l) => new Date(l.date).toISOString().split('T')[0] === date
                                                );
                                                const done = log?.completed;
                                                return (
                                                    <td key={date} className="text-center">
                                                        <button
                                                            className={`btn btn-sm ${done ? 'btn-success' : 'btn-outline-secondary'}`}
                                                            style={{ width: 32, height: 32, padding: 0 }}
                                                            onClick={() => toggleLog(habit.id, date)}
                                                        >
                                                            {done ? <i className="bi bi-check"></i> : ''}
                                                        </button>
                                                    </td>
                                                );
                                            })}
                                            <td className="text-center">
                                                {habit.streak > 0 ? (
                                                    <span className="badge bg-warning-subtle text-warning">🔥 {habit.streak}</span>
                                                ) : (
                                                    <span className="text-muted">0</span>
                                                )}
                                            </td>
                                            <td>
                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => deleteHabit(habit.id)}
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function getLast7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d.toISOString().split('T')[0]);
    }
    return days;
}
