import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/dashboard/summary')
            .then(({ data }) => setData(data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status" />
            </div>
        );
    }

    if (!data) return <div className="alert alert-warning">Failed to load dashboard.</div>;

    const { todayTasks, overdueTasks, weekStats, monthlyGoals, upcomingEvents } = data;

    return (
        <div>
            {/* Stats Row */}
            <div className="row g-3 mb-4">
                <div className="col-6 col-md-4">
                    <div className="card widget-card p-3">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-primary bg-opacity-10 rounded-3 p-2">
                                <i className="bi bi-list-task text-primary fs-4"></i>
                            </div>
                            <div>
                                <div className="text-muted small">Today&apos;s Tasks</div>
                                <h4 className="mb-0 fw-bold">{todayTasks.length}</h4>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-6 col-md-4">
                    <div className="card widget-card p-3">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-danger bg-opacity-10 rounded-3 p-2">
                                <i className="bi bi-exclamation-triangle text-danger fs-4"></i>
                            </div>
                            <div>
                                <div className="text-muted small">Overdue</div>
                                <h4 className="mb-0 fw-bold">{overdueTasks}</h4>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-6 col-md-4">
                    <div className="card widget-card p-3">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-warning bg-opacity-10 rounded-3 p-2">
                                <i className="bi bi-trophy text-warning fs-4"></i>
                            </div>
                            <div>
                                <div className="text-muted small">Week Progress</div>
                                <h4 className="mb-0 fw-bold">
                                    {weekStats.total > 0
                                        ? Math.round((weekStats.done / weekStats.total) * 100)
                                        : 0}%
                                </h4>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                {/* Today's Tasks Column */}
                <div className="col-lg-6">
                    <div className="card widget-card">
                        <div className="card-header border-0 d-flex justify-content-between align-items-center pt-3">
                            <h6 className="mb-0 fw-semibold">
                                <i className="bi bi-calendar-day me-2 text-primary"></i>Today&apos;s Tasks
                            </h6>
                            <span className="badge bg-primary-subtle text-primary">
                                {todayTasks.filter((t) => t.status === 'DONE').length}/{todayTasks.length} done
                            </span>
                        </div>
                        <div className="card-body pt-2">
                            {todayTasks.length === 0 ? (
                                <p className="text-muted mb-0">No tasks for today. Enjoy the free time!</p>
                            ) : (
                                <ul className="list-group list-group-flush">
                                    {todayTasks.map((task) => (
                                        <li key={task.id} className="list-group-item d-flex align-items-center px-0">
                                            <span
                                                className={`me-3 ${task.status === 'DONE' ? 'text-decoration-line-through text-muted' : ''}`}
                                            >
                                                {task.status === 'DONE' ? (
                                                    <i className="bi bi-check-circle-fill text-success me-2"></i>
                                                ) : (
                                                    <i className="bi bi-circle me-2 text-muted"></i>
                                                )}
                                                {task.title}
                                            </span>
                                            {task.category && (
                                                <span
                                                    className="category-dot ms-auto"
                                                    style={{ backgroundColor: task.category.color }}
                                                    title={task.category.name}
                                                ></span>
                                            )}
                                            <span className={`badge ms-2 bg-${priorityColor(task.priority)}-subtle text-${priorityColor(task.priority)}`}>
                                                {task.priority}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="col-lg-6">
                    {/* Upcoming Events */}
                    <div className="card widget-card mt-4">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">
                                <i className="bi bi-calendar-event me-2 text-info"></i>Upcoming Events
                            </h6>
                        </div>
                        <div className="card-body pt-2">
                            {upcomingEvents.length === 0 ? (
                                <p className="text-muted mb-0">No upcoming events.</p>
                            ) : (
                                <ul className="list-group list-group-flush">
                                    {upcomingEvents.map((event) => (
                                        <li key={event.id} className="list-group-item d-flex justify-content-between px-0">
                                            <div>
                                                <strong>{event.title}</strong>
                                                {(event.recurrence || event.isRecurrenceInstance) && (
                                                    <span className="badge bg-primary-subtle text-primary ms-2" style={{ fontSize: '0.65rem' }}>
                                                        🔁
                                                    </span>
                                                )}
                                                <br />
                                                <small className="text-muted">
                                                    {new Date(event.startAt).toLocaleDateString('en-US', {
                                                        weekday: 'short',
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    })}
                                                </small>
                                            </div>
                                            {event.category && (
                                                <span
                                                    className="category-dot align-self-center"
                                                    style={{ backgroundColor: event.category.color }}
                                                ></span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    {/* Monthly Goals */}
                    <div className="card widget-card mt-4">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">
                                <i className="bi bi-trophy me-2 text-warning"></i>Monthly Goals
                            </h6>
                        </div>
                        <div className="card-body pt-2">
                            {monthlyGoals.length === 0 ? (
                                <p className="text-muted mb-0">No goals set for this month.</p>
                            ) : (
                                monthlyGoals.map((goal) => (
                                    <div key={goal.id} className="mb-3">
                                        <div className="d-flex justify-content-between mb-1">
                                            <span>{goal.objective}</span>
                                            <small className="text-muted">{goal.progress}%</small>
                                        </div>
                                        <div className="progress progress-thin">
                                            <div
                                                className="progress-bar"
                                                style={{ width: `${goal.progress}%`, backgroundColor: goal.category?.color || '#6366f1' }}
                                            ></div>
                                        </div>
                                    </div>
                                ))
                            )}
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
