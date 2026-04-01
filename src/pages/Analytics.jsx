import { useState, useEffect } from 'react';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Analytics() {
    const [analytics, setAnalytics] = useState(null);
    const [days, setDays] = useState(30);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        api.get('/dashboard/analytics', { params: { days } })
            .then(({ data }) => setAnalytics(data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [days]);

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" />
            </div>
        );
    }

    if (!analytics) return <div className="alert alert-warning">Failed to load analytics.</div>;

    const { taskBreakdown } = analytics;

    // Task breakdown donut
    const statusColors = {
        TODO: '#94a3b8',
        IN_PROGRESS: '#3b82f6',
        DONE: '#22c55e',
        CANCELLED: '#ef4444',
    };
    const taskData = {
        labels: taskBreakdown.map((t) => t.status.replace('_', ' ')),
        datasets: [
            {
                data: taskBreakdown.map((t) => t.count),
                backgroundColor: taskBreakdown.map((t) => statusColors[t.status] || '#6366f1'),
            },
        ],
    };

    const doughnutOptions = {
        plugins: {
            legend: { labels: { color: '#8896ab' } },
        },
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="mb-0 fw-semibold">
                    <i className="bi bi-bar-chart-line me-2 text-primary"></i>Analytics
                </h5>
                <div className="btn-group btn-group-sm">
                    {[7, 14, 30, 90].map((d) => (
                        <button
                            key={d}
                            className={`btn ${days === d ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => setDays(d)}
                        >
                            {d}d
                        </button>
                    ))}
                </div>
            </div>

            <div className="row g-4">
                {/* Task Breakdown */}
                <div className="col-lg-6 mx-auto">
                    <div className="card widget-card">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">Task Breakdown</h6>
                        </div>
                        <div className="card-body d-flex justify-content-center">
                            {taskBreakdown.length === 0 ? (
                                <p className="text-muted">No tasks in this period.</p>
                            ) : (
                                <div style={{ maxWidth: 250 }}>
                                    <Doughnut data={taskData} options={doughnutOptions} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
