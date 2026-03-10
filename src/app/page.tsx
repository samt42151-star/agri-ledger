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

interface RecordItem {
  id: string;
  farmerName: string;
  farmerId: string;
  weight: number;
  qualityGrade: string;
  totalPrice: number;
  createdAt: string;
  smsSent: boolean;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentRecords, setRecentRecords] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/records')
      .then((res) => res.json())
      .then((data) => {
        setStats(data.stats);
        setRecentRecords(data.records.slice(0, 6));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <>
        <div className="page-header">
          <h2>Dashboard</h2>
          <p>Loading...</p>
        </div>
        <div className="page-body">
          <div className="stats-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="stat-card" style={{ opacity: 0.5, animation: 'pulse 1.5s infinite' }}>
                <div className="stat-card-icon green" style={{ opacity: 0.3 }} />
                <div className="stat-card-value" style={{ background: '#e2e8f0', width: '60%', height: 28, borderRadius: 6 }} />
                <div className="stat-card-label" style={{ background: '#e2e8f0', width: '40%', height: 14, borderRadius: 4, marginTop: 8 }} />
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  const gradeColor: Record<string, string> = {
    A: 'badge-success',
    B: 'badge-info',
    C: 'badge-warning',
    D: 'badge-danger',
  };

  return (
    <>
      <div className="page-header">
        <h2>📊 Dashboard</h2>
        <p>Welcome back! Here&#39;s your farm management overview for today.</p>
      </div>

      <div className="page-body">
        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card animate-fade-in" style={{ animationDelay: '0ms' }}>
            <div className="stat-card-icon green">📦</div>
            <div className="stat-card-value">{stats?.todayRecords ?? 0}</div>
            <div className="stat-card-label">Today&#39;s Deliveries</div>
            <div className="stat-card-change up">↑ {stats?.totalRecords ?? 0} total</div>
          </div>

          <div className="stat-card animate-fade-in" style={{ animationDelay: '100ms' }}>
            <div className="stat-card-icon amber">⚖️</div>
            <div className="stat-card-value">{stats?.todayWeight?.toLocaleString() ?? 0} kg</div>
            <div className="stat-card-label">Today&#39;s Weight</div>
            <div className="stat-card-change up">↑ {stats?.totalWeight?.toLocaleString() ?? 0} kg total</div>
          </div>

          <div className="stat-card animate-fade-in" style={{ animationDelay: '200ms' }}>
            <div className="stat-card-icon blue">💰</div>
            <div className="stat-card-value">KES {stats?.todayRevenue?.toLocaleString() ?? 0}</div>
            <div className="stat-card-label">Today&#39;s Revenue</div>
            <div className="stat-card-change up">↑ KES {stats?.totalRevenue?.toLocaleString() ?? 0} total</div>
          </div>

          <div className="stat-card animate-fade-in" style={{ animationDelay: '300ms' }}>
            <div className="stat-card-icon green">👨‍🌾</div>
            <div className="stat-card-value">{stats?.totalFarmers ?? 0}</div>
            <div className="stat-card-label">Registered Farmers</div>
            <div className="stat-card-change up">Active</div>
          </div>
        </div>

        {/* Recent Records Table */}
        <div className="card animate-fade-in" style={{ animationDelay: '400ms' }}>
          <div className="card-header">
            <h3>📋 Recent Deliveries</h3>
            <a href="/history" className="btn btn-secondary btn-sm">View All →</a>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {recentRecords.length === 0 ? (
              <div className="empty-state">
                <div className="icon">📦</div>
                <h3>No records yet</h3>
                <p>Submit your first delivery record to see it here.</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Farmer</th>
                    <th>Weight</th>
                    <th>Grade</th>
                    <th>Amount</th>
                    <th>SMS</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRecords.map((r) => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600, color: 'var(--primary-600)' }}>{r.id}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{r.farmerName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{r.farmerId}</div>
                      </td>
                      <td>{r.weight} kg</td>
                      <td><span className={`badge ${gradeColor[r.qualityGrade]}`}>Grade {r.qualityGrade}</span></td>
                      <td style={{ fontWeight: 600 }}>KES {r.totalPrice.toLocaleString()}</td>
                      <td>{r.smsSent ? <span className="badge badge-success">✓ Sent</span> : <span className="badge badge-warning">Pending</span>}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        {new Date(r.createdAt).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
