'use client';

import { useState, useEffect } from 'react';

interface DashboardStats {
    totalRecords: number;
    totalWeight: number;
    totalRevenue: number;
    totalFarmers: number;
    todayRecords: number;
    todayWeight: number;
    todayRevenue: number;
}

interface Farmer {
    id: string;
    name: string;
    phone: string;
    location: string;
    totalDeliveries: number;
    totalWeight: number;
}

interface RecordItem {
    id: string;
    farmerName: string;
    farmerId: string;
    weight: number;
    qualityGrade: string;
    totalPrice: number;
    createdAt: string;
}

export default function AdminPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [records, setRecords] = useState<RecordItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/records')
            .then((res) => res.json())
            .then((data) => {
                setStats(data.stats);
                setFarmers(data.farmers);
                setRecords(data.records);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    // Grade distribution
    const gradeDistribution = records.reduce(
        (acc, r) => {
            acc[r.qualityGrade] = (acc[r.qualityGrade] || 0) + 1;
            return acc;
        },
        {} as Record<string, number>
    );

    // Top farmers by weight
    const topFarmers = [...farmers].sort((a, b) => b.totalWeight - a.totalWeight).slice(0, 5);

    // Daily summary (last 5 days)
    const dailySummary: { date: string; count: number; weight: number; revenue: number }[] = [];
    const last5Days = Array.from({ length: 5 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
    });

    last5Days.forEach((date) => {
        const dayRecords = records.filter((r) => r.createdAt.startsWith(date));
        dailySummary.push({
            date,
            count: dayRecords.length,
            weight: dayRecords.reduce((s, r) => s + r.weight, 0),
            revenue: dayRecords.reduce((s, r) => s + r.totalPrice, 0),
        });
    });

    const gradeColors: Record<string, string> = { A: '#22c55e', B: '#3b82f6', C: '#f59e0b', D: '#ef4444' };

    if (loading) {
        return (
            <>
                <div className="page-header"><h2>Admin Panel</h2><p>Loading...</p></div>
                <div className="page-body"><div style={{ animation: 'pulse 1.5s infinite', opacity: 0.5, padding: 40, textAlign: 'center' }}>Loading admin data...</div></div>
            </>
        );
    }

    return (
        <>
            <div className="page-header">
                <h2>⚙️ Admin Dashboard</h2>
                <p>Full overview and analytics for farm management.</p>
            </div>

            <div className="page-body">
                {/* Overview Stats */}
                <div className="stats-grid">
                    <div className="stat-card animate-fade-in">
                        <div className="stat-card-icon green">📊</div>
                        <div className="stat-card-value">{stats?.totalRecords}</div>
                        <div className="stat-card-label">Total Transactions</div>
                    </div>
                    <div className="stat-card animate-fade-in" style={{ animationDelay: '100ms' }}>
                        <div className="stat-card-icon amber">⚖️</div>
                        <div className="stat-card-value">{stats?.totalWeight?.toLocaleString()} kg</div>
                        <div className="stat-card-label">Total Weight Collected</div>
                    </div>
                    <div className="stat-card animate-fade-in" style={{ animationDelay: '200ms' }}>
                        <div className="stat-card-icon blue">💰</div>
                        <div className="stat-card-value">KES {stats?.totalRevenue?.toLocaleString()}</div>
                        <div className="stat-card-label">Total Revenue</div>
                    </div>
                    <div className="stat-card animate-fade-in" style={{ animationDelay: '300ms' }}>
                        <div className="stat-card-icon green">👨‍🌾</div>
                        <div className="stat-card-value">{stats?.totalFarmers}</div>
                        <div className="stat-card-label">Registered Farmers</div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                    {/* Grade Distribution */}
                    <div className="card animate-fade-in" style={{ animationDelay: '400ms' }}>
                        <div className="card-header">
                            <h3>🏷️ Quality Grade Distribution</h3>
                        </div>
                        <div className="card-body">
                            {['A', 'B', 'C', 'D'].map((grade) => {
                                const count = gradeDistribution[grade] || 0;
                                const pct = records.length > 0 ? (count / records.length) * 100 : 0;
                                return (
                                    <div key={grade} style={{ marginBottom: 16 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.85rem' }}>
                                            <span style={{ fontWeight: 600 }}>Grade {grade}</span>
                                            <span style={{ color: 'var(--text-secondary)' }}>{count} records ({pct.toFixed(0)}%)</span>
                                        </div>
                                        <div style={{ height: 8, background: 'var(--neutral-100)', borderRadius: 100, overflow: 'hidden' }}>
                                            <div
                                                style={{
                                                    width: `${pct}%`,
                                                    height: '100%',
                                                    background: gradeColors[grade],
                                                    borderRadius: 100,
                                                    transition: 'width 0.8s ease',
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Top Farmers */}
                    <div className="card animate-fade-in" style={{ animationDelay: '500ms' }}>
                        <div className="card-header">
                            <h3>🏆 Top Farmers by Weight</h3>
                        </div>
                        <div className="card-body" style={{ padding: 0 }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Farmer</th>
                                        <th>Deliveries</th>
                                        <th>Total Weight</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topFarmers.map((f, i) => (
                                        <tr key={f.id}>
                                            <td>
                                                <span
                                                    style={{
                                                        width: 24,
                                                        height: 24,
                                                        borderRadius: '50%',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: '0.72rem',
                                                        fontWeight: 700,
                                                        background: i === 0 ? '#fef3c7' : i === 1 ? '#f1f5f9' : i === 2 ? '#fef3c7' : 'var(--neutral-100)',
                                                        color: i === 0 ? '#d97706' : 'var(--text-secondary)',
                                                    }}
                                                >
                                                    {i + 1}
                                                </span>
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 500 }}>{f.name}</div>
                                                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{f.location}</div>
                                            </td>
                                            <td>{f.totalDeliveries}</td>
                                            <td style={{ fontWeight: 600 }}>{f.totalWeight.toLocaleString()} kg</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Daily Summary */}
                <div className="card animate-fade-in" style={{ animationDelay: '600ms' }}>
                    <div className="card-header">
                        <h3>📅 Daily Summary (Last 5 Days)</h3>
                    </div>
                    <div className="card-body" style={{ padding: 0 }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Deliveries</th>
                                    <th>Total Weight</th>
                                    <th>Total Revenue</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dailySummary.map((d) => (
                                    <tr key={d.date}>
                                        <td style={{ fontWeight: 500 }}>
                                            {new Date(d.date + 'T00:00:00').toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short' })}
                                        </td>
                                        <td>
                                            <span className="badge badge-info">{d.count} records</span>
                                        </td>
                                        <td>{d.weight.toLocaleString()} kg</td>
                                        <td style={{ fontWeight: 700, color: 'var(--primary-700)' }}>KES {d.revenue.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
