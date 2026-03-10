'use client';

import { useState, useEffect } from 'react';
import Toast, { useToast } from '../../components/Toast';

interface Farmer {
    id: string;
    name: string;
    phone: string;
    location: string;
    totalDeliveries: number;
    totalWeight: number;
    createdAt: string;
}

export default function ManageFarmersPage() {
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [location, setLocation] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { toast, showToast } = useToast();

    const fetchFarmers = () => {
        fetch('/api/farmers')
            .then((res) => res.json())
            .then((data) => {
                setFarmers(data.farmers);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    };

    useEffect(() => {
        fetchFarmers();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !phone || !location) {
            showToast({ message: 'Please fill in all fields', type: 'error' });
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch('/api/farmers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, phone, location }),
            });
            const data = await res.json();

            if (data.success) {
                showToast({ message: `Farmer ${data.farmer.name} registered with ID ${data.farmer.id}!`, type: 'success' });
                setName('');
                setPhone('');
                setLocation('');
                setShowForm(false);
                fetchFarmers();
            } else {
                showToast({ message: data.error || 'Failed to add farmer', type: 'error' });
            }
        } catch {
            showToast({ message: 'Network error. Please try again.', type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <div className="page-header">
                <h2>👨‍🌾 Manage Farmers</h2>
                <p>View, search, and register new farmers in the system.</p>
            </div>

            <div className="page-body">
                {/* Add Farmer Button */}
                <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'flex-end' }}>
                    <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                        {showForm ? '✕ Cancel' : '+ Register New Farmer'}
                    </button>
                </div>

                {/* Add Farmer Form */}
                {showForm && (
                    <div className="card animate-fade-in" style={{ marginBottom: 20 }}>
                        <div className="card-header">
                            <h3>Register New Farmer</h3>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                                    <div className="form-group">
                                        <label className="form-label">Full Name *</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="e.g. John Kamau"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Phone Number *</label>
                                        <input
                                            type="tel"
                                            className="form-input"
                                            placeholder="e.g. +254712345678"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Location *</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="e.g. Nyeri County"
                                            value={location}
                                            onChange={(e) => setLocation(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? '⏳ Registering...' : '✅ Register Farmer'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Farmers Table */}
                <div className="card animate-fade-in">
                    <div className="card-header">
                        <h3>All Registered Farmers</h3>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {farmers.length} farmers
                        </span>
                    </div>
                    <div className="card-body" style={{ padding: 0 }}>
                        {loading ? (
                            <div className="empty-state"><p>Loading farmers...</p></div>
                        ) : farmers.length === 0 ? (
                            <div className="empty-state">
                                <div className="icon">👨‍🌾</div>
                                <h3>No farmers registered</h3>
                                <p>Click the button above to register your first farmer.</p>
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Farmer ID</th>
                                            <th>Name</th>
                                            <th>Phone</th>
                                            <th>Location</th>
                                            <th>Deliveries</th>
                                            <th>Total Weight</th>
                                            <th>Registered</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {farmers.map((f) => (
                                            <tr key={f.id}>
                                                <td style={{ fontWeight: 600, color: 'var(--primary-600)' }}>{f.id}</td>
                                                <td style={{ fontWeight: 500 }}>{f.name}</td>
                                                <td>{f.phone}</td>
                                                <td>{f.location}</td>
                                                <td>
                                                    <span className="badge badge-info">{f.totalDeliveries}</span>
                                                </td>
                                                <td style={{ fontWeight: 600 }}>{f.totalWeight.toLocaleString()} kg</td>
                                                <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                                                    {new Date(f.createdAt).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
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

            <Toast toast={toast} />
        </>
    );
}
