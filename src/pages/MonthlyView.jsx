import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/* ── helpers ── */
function getMonthWeeks(year, month) {
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startDay = first.getDay(); // 0=Sun

    const weeks = [];
    let current = new Date(first);
    current.setDate(current.getDate() - startDay); // back to Sunday

    while (current <= last || weeks.length === 0 || weeks[weeks.length - 1].length < 7) {
        const week = [];
        for (let d = 0; d < 7; d++) {
            week.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }
        weeks.push(week);
        if (current > last && week[6] >= last) break;
    }
    return weeks;
}

function fmtDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

const typeColors = {
    PERSONAL: '#6366f1',
    APPOINTMENT: '#f59e0b',
    MEETING: '#3b82f6',
    REMINDER: '#10b981',
    DEADLINE: '#ef4444',
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function MonthlyView() {
    const today = new Date();
    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth());
    const [events, setEvents] = useState([]);
    const [goals, setGoals] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [newEvent, setNewEvent] = useState({ title: '', startAt: '', endAt: '', type: 'PERSONAL', recurrence: '' });
    const [newGoal, setNewGoal] = useState({ objective: '' });

    const currentMonth = `${year}-${String(month + 1).padStart(2, '0')}`;

    const loadData = useCallback(async () => {
        const from = `${year}-${String(month + 1).padStart(2, '0')}-01`;
        const lastDay = new Date(year, month + 1, 0).getDate();
        const to = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

        const [eventsRes, goalsRes] = await Promise.all([
            api.get('/events', { params: { from, to } }),
            api.get('/goals', { params: { month: currentMonth } }),
        ]);

        setEvents(eventsRes.data);
        setGoals(goalsRes.data);
    }, [year, month, currentMonth]);

    useEffect(() => { loadData(); }, [loadData]);

    /* ── navigation ── */
    const prevMonth = () => {
        if (month === 0) { setYear(y => y - 1); setMonth(11); }
        else setMonth(m => m - 1);
    };
    const nextMonth = () => {
        if (month === 11) { setYear(y => y + 1); setMonth(0); }
        else setMonth(m => m + 1);
    };
    const goToday = () => { setYear(today.getFullYear()); setMonth(today.getMonth()); };

    /* ── events ── */
    const openAddEvent = (dateStr) => {
        setNewEvent({ title: '', startAt: dateStr + 'T09:00', endAt: dateStr + 'T10:00', type: 'PERSONAL', recurrence: '' });
        setShowModal(true);
    };

    const saveEvent = async (e) => {
        e.preventDefault();
        const payload = { ...newEvent };
        if (!payload.recurrence) delete payload.recurrence;
        await api.post('/events', payload);
        setShowModal(false);
        setNewEvent({ title: '', startAt: '', endAt: '', type: 'PERSONAL', recurrence: '' });
        loadData();
    };

    const deleteEvent = async (id) => {
        if (!window.confirm('Delete this event?')) return;
        await api.delete(`/events/${id}`);
        loadData();
    };

    /* ── goals ── */
    const saveGoal = async (e) => {
        e.preventDefault();
        if (!newGoal.objective.trim()) return;
        await api.post('/goals', { objective: newGoal.objective, month: currentMonth });
        setNewGoal({ objective: '' });
        loadData();
    };

    const updateGoalProgress = async (goalId, progress) => {
        await api.put(`/goals/${goalId}`, { progress: Math.min(100, Math.max(0, progress)) });
        loadData();
    };

    const deleteGoal = async (id) => {
        await api.delete(`/goals/${id}`);
        loadData();
    };

    /* ── build weeks ── */
    const weeks = getMonthWeeks(year, month);
    const eventsForDay = (date) =>
        events.filter((ev) => sameDay(new Date(ev.startAt), date));

    const monthLabel = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const isToday = (d) => sameDay(d, today);
    const isCurrentMonth = (d) => d.getMonth() === month;

    return (
        <div className="row g-4">
            {/* Calendar */}
            <div className="col-lg-8">
                <div className="card widget-card">
                    <div className="card-header border-0 pt-3 d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-2">
                            <button className="btn btn-sm btn-outline-secondary" onClick={prevMonth}>
                                <i className="bi bi-chevron-left"></i>
                            </button>
                            <button className="btn btn-sm btn-outline-secondary" onClick={nextMonth}>
                                <i className="bi bi-chevron-right"></i>
                            </button>
                            <button className="btn btn-sm btn-outline-primary" onClick={goToday}>Today</button>
                        </div>
                        <h6 className="mb-0 fw-semibold">{monthLabel}</h6>
                    </div>
                    <div className="card-body p-2 p-md-3">
                        {/* Day name headers */}
                        <div className="cal-header-row">
                            {DAY_NAMES.map((d) => (
                                <div key={d} className="cal-header-cell">{d}</div>
                            ))}
                        </div>

                        {/* Weeks */}
                        {weeks.map((week, wi) => (
                            <div key={wi} className="cal-week">
                                <div className="cal-week-label">
                                    Week {wi + 1}
                                </div>
                                <div className="cal-week-row">
                                    {week.map((day) => {
                                        const dayEvents = eventsForDay(day);
                                        const dateStr = fmtDate(day);
                                        return (
                                            <div
                                                key={dateStr}
                                                className={`cal-day ${isToday(day) ? 'cal-today' : ''} ${!isCurrentMonth(day) ? 'cal-other-month' : ''}`}
                                                onClick={() => openAddEvent(dateStr)}
                                            >
                                                <div className="cal-day-number">{day.getDate()}</div>
                                                <div className="cal-day-events">
                                                    {dayEvents.slice(0, 3).map((ev) => (
                                                        <div
                                                            key={ev.id}
                                                            className="cal-event-pill"
                                                            style={{ backgroundColor: ev.category?.color || typeColors[ev.type] || '#6366f1' }}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                const deleteId = ev.originalEventId || ev.id;
                                                                deleteEvent(deleteId);
                                                            }}
                                                            title={`${ev.title}${ev.recurrence || ev.isRecurrenceInstance ? ' (recurring)' : ''} — click to delete`}
                                                        >
                                                            {ev.recurrence || ev.isRecurrenceInstance ? '🔁 ' : ''}{ev.title}
                                                        </div>
                                                    ))}
                                                    {dayEvents.length > 3 && (
                                                        <div className="cal-event-more">+{dayEvents.length - 3} more</div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Monthly Goals sidebar */}
            <div className="col-lg-4">
                <div className="card widget-card">
                    <div className="card-header border-0 pt-3">
                        <h6 className="mb-0 fw-semibold">
                            <i className="bi bi-trophy me-2 text-warning"></i>
                            Goals for {monthLabel}
                        </h6>
                    </div>
                    <div className="card-body">
                        <form onSubmit={saveGoal} className="d-flex gap-2 mb-3">
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Add a goal..."
                                value={newGoal.objective}
                                onChange={(e) => setNewGoal({ ...newGoal, objective: e.target.value })}
                            />
                            <button type="submit" className="btn btn-sm btn-primary">
                                <i className="bi bi-plus-lg"></i>
                            </button>
                        </form>

                        {goals.length === 0 ? (
                            <p className="text-muted small">No goals yet for this month.</p>
                        ) : (
                            goals.map((goal) => (
                                <div key={goal.id} className="mb-3 p-2 border rounded">
                                    <div className="d-flex justify-content-between align-items-start mb-1">
                                        <span className="small fw-medium">{goal.objective}</span>
                                        <button
                                            className="btn btn-sm btn-outline-danger py-0 px-1"
                                            onClick={() => deleteGoal(goal.id)}
                                        >
                                            <i className="bi bi-x"></i>
                                        </button>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <div className="progress progress-thin flex-grow-1">
                                            <div
                                                className="progress-bar"
                                                style={{ width: `${goal.progress}%`, backgroundColor: goal.category?.color || '#6366f1' }}
                                            ></div>
                                        </div>
                                        <small className="text-muted" style={{ minWidth: 35 }}>{goal.progress}%</small>
                                    </div>
                                    <div className="d-flex gap-1 mt-1">
                                        <button
                                            className="btn btn-outline-secondary btn-sm py-0 px-1"
                                            onClick={() => updateGoalProgress(goal.id, goal.progress - 10)}
                                        >-10</button>
                                        <button
                                            className="btn btn-outline-primary btn-sm py-0 px-1"
                                            onClick={() => updateGoalProgress(goal.id, goal.progress + 10)}
                                        >+10</button>
                                        <button
                                            className="btn btn-outline-success btn-sm py-0 px-1"
                                            onClick={() => updateGoalProgress(goal.id, 100)}
                                        >Done</button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Events list for current month */}
                <div className="card widget-card mt-4">
                    <div className="card-header border-0 pt-3">
                        <h6 className="mb-0 fw-semibold">
                            <i className="bi bi-calendar-event me-2 text-info"></i>
                            Events this month
                        </h6>
                    </div>
                    <div className="card-body pt-2">
                        {events.length === 0 ? (
                            <p className="text-muted small">No events. Click a day to add one.</p>
                        ) : (
                            <ul className="list-group list-group-flush">
                                {events
                                    .filter((ev, idx, arr) =>
                                        // Deduplicate: show each original event only once in the list
                                        !ev.isRecurrenceInstance || !arr.some((e) => e.id === ev.originalEventId)
                                    )
                                    .sort((a, b) => new Date(a.startAt) - new Date(b.startAt))
                                    .map((ev) => (
                                        <li key={ev.id} className="list-group-item d-flex justify-content-between align-items-center px-0 py-2">
                                            <div>
                                                <span
                                                    className="d-inline-block rounded-circle me-2"
                                                    style={{ width: 8, height: 8, backgroundColor: ev.category?.color || typeColors[ev.type] || '#6366f1' }}
                                                ></span>
                                                <span className="small">{ev.title}</span>
                                                {(ev.recurrence || ev.isRecurrenceInstance) && (
                                                    <span className="badge bg-primary-subtle text-primary ms-2" style={{ fontSize: '0.65rem' }}>
                                                        🔁 {ev.recurrence || 'recurring'}
                                                    </span>
                                                )}
                                                <br />
                                                <small className="text-muted ms-3">
                                                    {new Date(ev.startAt).toLocaleDateString('en-US', {
                                                        weekday: 'short', month: 'short', day: 'numeric',
                                                        hour: '2-digit', minute: '2-digit',
                                                    })}
                                                </small>
                                            </div>
                                            <button
                                                className="btn btn-sm btn-outline-danger py-0 px-1"
                                                onClick={() => deleteEvent(ev.originalEventId || ev.id)}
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

            {/* Add Event Modal */}
            {showModal && (
                <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <form onSubmit={saveEvent}>
                                <div className="modal-header">
                                    <h5 className="modal-title">Add Event</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Title</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={newEvent.title}
                                            onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                    <div className="row g-2 mb-3">
                                        <div className="col">
                                            <label className="form-label">Start</label>
                                            <input
                                                type="datetime-local"
                                                className="form-control"
                                                value={newEvent.startAt}
                                                onChange={(e) => setNewEvent({ ...newEvent, startAt: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col">
                                            <label className="form-label">End</label>
                                            <input
                                                type="datetime-local"
                                                className="form-control"
                                                value={newEvent.endAt}
                                                onChange={(e) => setNewEvent({ ...newEvent, endAt: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="row g-2 mb-3">
                                        <div className="col">
                                            <label className="form-label">Type</label>
                                            <select
                                                className="form-select"
                                                value={newEvent.type}
                                                onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                                            >
                                                <option value="PERSONAL">Personal</option>
                                                <option value="APPOINTMENT">Appointment</option>
                                                <option value="MEETING">Meeting</option>
                                                <option value="REMINDER">Reminder</option>
                                                <option value="DEADLINE">Deadline</option>
                                            </select>
                                        </div>
                                        <div className="col">
                                            <label className="form-label">Repeat</label>
                                            <select
                                                className="form-select"
                                                value={newEvent.recurrence}
                                                onChange={(e) => setNewEvent({ ...newEvent, recurrence: e.target.value })}
                                            >
                                                <option value="">No repeat</option>
                                                <option value="DAILY">Every day</option>
                                                <option value="WEEKDAYS">Every weekday (Mon–Fri)</option>
                                                <option value="WEEKLY">Every week</option>
                                                <option value="BIWEEKLY">Every 2 weeks</option>
                                                <option value="MONTHLY">Every month</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">Save Event</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
