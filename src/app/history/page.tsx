'use client';

import { useState, useEffect } from 'react';

interface RecordItem {
    id: string;
    farmerId: string;
    farmerName: string;
    weight: number;
    qualityGrade: string;
    pricePerKg: number;
    totalPrice: number;
    createdAt: string;
    smsSent: boolean;
}

export default function HistoryPage() {
    const [records, setRecords] = useState<RecordItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [gradeFilter, setGradeFilter] = useState('');

    useEffect(() => {
        fetch('/api/records')
            .then((res) => res.json())
            .then((data) => {
                setRecords(data.records);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const filtered = records.filter((r) => {
        const matchesSearch =
            r.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.farmerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesGrade = gradeFilter ? r.qualityGrade === gradeFilter : true;
        return matchesSearch && matchesGrade;
    });

    const totalWeight = filtered.reduce((s, r) => s + r.weight, 0);
    const totalRevenue = filtered.reduce((s, r) => s + r.totalPrice, 0);

    const gradeColor: Record<string, string> = {
        A: 'badge-success',
        B: 'badge-info',
        C: 'badge-warning',
        D: 'badge-danger',
    };

    return (
        <>
            <div className="page-header">
                <h2>📋 Sales History</h2>
                <p>Complete history of all farmer deliveries and transactions.</p>
            </div>

            <div className="page-body">
                {/* Summary Cards */}
                <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    <div className="stat-card animate-fade-in">
                        <div className="stat-card-icon green">📦</div>
                        <div className="stat-card-value">{filtered.length}</div>
                        <div className="stat-card-label">Total Records</div>
                    </div>
                    <div className="stat-card animate-fade-in" style={{ animationDelay: '100ms' }}>
                        <div className="stat-card-icon amber">⚖️</div>
                        <div className="stat-card-value">{totalWeight.toLocaleString()} kg</div>
                        <div className="stat-card-label">Total Weight</div>
                    </div>
                    <div className="stat-card animate-fade-in" style={{ animationDelay: '200ms' }}>
                        <div className="stat-card-icon blue">💰</div>
                        <div className="stat-card-value">KES {totalRevenue.toLocaleString()}</div>
                        <div className="stat-card-label">Total Revenue</div>
                    </div>
                </div>

                {/* Filters */}
                <div className="card animate-fade-in" style={{ animationDelay: '300ms', marginBottom: 20 }}>
                    <div className="card-body" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 200 }}>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="🔍 Search by farmer name, ID, or record ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <select
                            className="form-select"
                            style={{ width: 160 }}
                            value={gradeFilter}
                            onChange={(e) => setGradeFilter(e.target.value)}
                        >
                            <option value="">All Grades</option>
                            <option value="A">Grade A</option>
                            <option value="B">Grade B</option>
                            <option value="C">Grade C</option>
                            <option value="D">Grade D</option>
                        </select>
                    </div>
                </div>

                {/* Records Table */}
                <div className="card animate-fade-in" style={{ animationDelay: '400ms' }}>
                    <div className="card-header">
                        <h3>All Transactions</h3>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            Showing {filtered.length} of {records.length} records
                        </span>
                    </div>
                    <div className="card-body" style={{ padding: 0 }}>
                        {loading ? (
                            <div className="empty-state">
                                <p>Loading records...</p>
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="empty-state">
                                <div className="icon">📋</div>
                                <h3>No records found</h3>
                                <p>Try adjusting your search or filter criteria.</p>
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Record ID</th>
                                            <th>Farmer</th>
                                            <th>Weight</th>
                                            <th>Grade</th>
                                            <th>Price/kg</th>
                                            <th>Total Amount</th>
                                            <th>SMS</th>
                                            <th>Date & Time</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.map((r) => (
                                            <tr key={r.id}>
                                                <td style={{ fontWeight: 600, color: 'var(--primary-600)' }}>{r.id}</td>
                                                <td>
                                                    <div style={{ fontWeight: 500 }}>{r.farmerName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{r.farmerId}</div>
                                                </td>
                                                <td style={{ fontWeight: 500 }}>{r.weight} kg</td>
                                                <td><span className={`badge ${gradeColor[r.qualityGrade]}`}>Grade {r.qualityGrade}</span></td>
                                                <td>KES {r.pricePerKg}</td>
                                                <td style={{ fontWeight: 700, color: 'var(--primary-700)' }}>KES {r.totalPrice.toLocaleString()}</td>
                                                <td>
                                                    {r.smsSent ? (
                                                        <span className="badge badge-success">✓ Sent</span>
                                                    ) : (
                                                        <span className="badge badge-warning">Pending</span>
                                                    )}
                                                </td>
                                                <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                                                    {new Date(r.createdAt).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    <br />
                                                    <span style={{ fontSize: '0.72rem' }}>
                                                        {new Date(r.createdAt).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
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
        </>
    );
}
