'use client';

import { useState, useEffect } from 'react';
import Toast, { useToast } from '../components/Toast';

interface Farmer {
    id: string;
    name: string;
}

export default function SubmitRecordPage() {
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [farmerId, setFarmerId] = useState('');
    const [weight, setWeight] = useState('');
    const [qualityGrade, setQualityGrade] = useState('');
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { toast, showToast } = useToast();

    const gradePrices: Record<string, number> = { A: 120, B: 95, C: 70, D: 45 };
    const estimatedTotal = weight && qualityGrade ? Number(weight) * (gradePrices[qualityGrade] || 0) : 0;

    useEffect(() => {
        fetch('/api/farmers')
            .then((res) => res.json())
            .then((data) => setFarmers(data.farmers))
            .catch(() => { });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!farmerId || !weight || !qualityGrade) {
            showToast({ message: 'Please fill in all required fields', type: 'error' });
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch('/api/records', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ farmerId, weight: Number(weight), qualityGrade, notes }),
            });

            const data = await res.json();

            if (data.success) {
                showToast({
                    message: `Record submitted! SMS sent to ${data.record.farmerName}. Total: KES ${data.record.totalPrice.toLocaleString()}`,
                    type: 'success',
                });
                // Reset form
                setFarmerId('');
                setWeight('');
                setQualityGrade('');
                setNotes('');
            } else {
                showToast({ message: data.error || 'Failed to submit', type: 'error' });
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
                <h2>📝 Submit Delivery Record</h2>
                <p>Record a new farmer delivery. An SMS confirmation will be sent automatically.</p>
            </div>

            <div className="page-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
                    {/* Form */}
                    <div className="card animate-fade-in">
                        <div className="card-header">
                            <h3>Delivery Details</h3>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="form-label">Farmer ID *</label>
                                    <select
                                        className="form-select"
                                        value={farmerId}
                                        onChange={(e) => setFarmerId(e.target.value)}
                                        required
                                    >
                                        <option value="">Select a farmer...</option>
                                        {farmers.map((f) => (
                                            <option key={f.id} value={f.id}>
                                                {f.id} — {f.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Weight (kg) *</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        placeholder="Enter weight in kilograms"
                                        value={weight}
                                        onChange={(e) => setWeight(e.target.value)}
                                        min="0.1"
                                        step="0.1"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Quality Grade *</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                                        {['A', 'B', 'C', 'D'].map((grade) => (
                                            <button
                                                type="button"
                                                key={grade}
                                                onClick={() => setQualityGrade(grade)}
                                                style={{
                                                    padding: '14px 12px',
                                                    borderRadius: 'var(--radius-md)',
                                                    border: qualityGrade === grade ? '2px solid var(--primary-500)' : '2px solid var(--border-color)',
                                                    background: qualityGrade === grade ? 'var(--primary-50)' : 'white',
                                                    cursor: 'pointer',
                                                    textAlign: 'center',
                                                    transition: 'all 0.15s ease',
                                                }}
                                            >
                                                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: qualityGrade === grade ? 'var(--primary-600)' : 'var(--text-primary)' }}>
                                                    Grade {grade}
                                                </div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                                                    KES {gradePrices[grade]}/kg
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Notes (Optional)</label>
                                    <textarea
                                        className="form-input"
                                        placeholder="Any additional notes..."
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        rows={3}
                                        style={{ resize: 'vertical' }}
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={submitting}>
                                    {submitting ? '⏳ Submitting...' : '✅ Submit Record & Send SMS'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Estimate Sidebar */}
                    <div className="card animate-fade-in" style={{ animationDelay: '200ms', position: 'sticky', top: 28 }}>
                        <div className="card-header">
                            <h3>💰 Estimate Preview</h3>
                        </div>
                        <div className="card-body">
                            <div style={{ textAlign: 'center', padding: '12px 0' }}>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Estimated Total</div>
                                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: estimatedTotal > 0 ? 'var(--primary-600)' : 'var(--text-muted)', letterSpacing: '-1px' }}>
                                    KES {estimatedTotal.toLocaleString()}
                                </div>
                            </div>

                            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 16, marginTop: 16 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.85rem' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Weight</span>
                                    <span style={{ fontWeight: 600 }}>{weight ? `${weight} kg` : '—'}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.85rem' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Grade</span>
                                    <span style={{ fontWeight: 600 }}>{qualityGrade ? `Grade ${qualityGrade}` : '—'}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.85rem' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Price/kg</span>
                                    <span style={{ fontWeight: 600 }}>{qualityGrade ? `KES ${gradePrices[qualityGrade]}` : '—'}</span>
                                </div>
                            </div>

                            <div style={{
                                marginTop: 16,
                                padding: 14,
                                background: 'var(--primary-50)',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.82rem',
                                color: 'var(--primary-700)',
                                lineHeight: 1.5,
                            }}>
                                📱 An SMS will be automatically sent to the farmer confirming delivery details and payment amount.
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Toast toast={toast} />
        </>
    );
}
