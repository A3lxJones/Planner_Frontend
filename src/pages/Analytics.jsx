import { useState, useEffect } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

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

    const { moodTrend, habitCompletionRate, taskBreakdown } = analytics;

    // Mood/Energy/Focus line chart
    const moodData = {
        labels: moodTrend.map((d) =>
            new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        ),
        datasets: [
            {
                label: 'Mood',
                data: moodTrend.map((d) => d.mood),
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'Energy',
                data: moodTrend.map((d) => d.energy),
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'Focus',
                data: moodTrend.map((d) => d.focus),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
            },
        ],
    };

    const moodOptions = {
        responsive: true,
        scales: {
            y: {
                min: 0, max: 5, ticks: { stepSize: 1, color: '#8896ab' },
                grid: { color: 'rgba(30, 45, 68, 0.6)' },
            },
            x: {
                ticks: { color: '#8896ab' },
                grid: { color: 'rgba(30, 45, 68, 0.6)' },
            },
        },
        plugins: {
            legend: { position: 'top', labels: { color: '#8896ab' } },
        },
    };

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
                {/* Summary Cards */}
                <div className="col-sm-6 col-md-4">
                    <div className="card widget-card p-3 text-center">
                        <div className="fs-1 fw-bold text-success">{habitCompletionRate}%</div>
                        <div className="text-muted">Habit Completion Rate</div>
                    </div>
                </div>
                <div className="col-sm-6 col-md-4">
                    <div className="card widget-card p-3 text-center">
                        <div className="fs-1 fw-bold text-primary">{moodTrend.length}</div>
                        <div className="text-muted">Days Tracked</div>
                    </div>
                </div>
                <div className="col-sm-12 col-md-4">
                    <div className="card widget-card p-3 text-center">
                        <div className="fs-1 fw-bold text-warning">
                            {moodTrend.length > 0
                                ? (moodTrend.reduce((s, d) => s + (d.mood || 0), 0) / moodTrend.filter((d) => d.mood).length || 0).toFixed(1)
                                : '—'}
                        </div>
                        <div className="text-muted">Avg Mood</div>
                    </div>
                </div>

                {/* Mood/Energy/Focus Trend */}
                <div className="col-lg-8">
                    <div className="card widget-card">
                        <div className="card-header border-0 pt-3">
                            <h6 className="mb-0 fw-semibold">Mood, Energy &amp; Focus Trend</h6>
                        </div>
                        <div className="card-body">
                            {moodTrend.length === 0 ? (
                                <p className="text-muted">No daily entries yet. Start tracking!</p>
                            ) : (
                                <Line data={moodData} options={moodOptions} />
                            )}
                        </div>
                    </div>
                </div>

                {/* Task Breakdown */}
                <div className="col-lg-4">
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
