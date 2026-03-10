import { NextRequest, NextResponse } from 'next/server';
import { getAllRecords, addRecord, getStats, getAllFarmers, sendSMS } from '../../lib/db';

export async function GET() {
    const records = getAllRecords();
    const stats = getStats();
    const farmers = getAllFarmers();
    return NextResponse.json({ records, stats, farmers });
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { farmerId, weight, qualityGrade, notes } = body;

        if (!farmerId || !weight || !qualityGrade) {
            return NextResponse.json(
                { error: 'Missing required fields: farmerId, weight, qualityGrade' },
                { status: 400 }
            );
        }

        const record = addRecord({
            farmerId,
            weight: Number(weight),
            qualityGrade,
            notes: notes || '',
        });

        // Send SMS notification (mocked)
        const smsResult = sendSMS(
            record.farmerPhone,
            `Hi ${record.farmerName}, your delivery of ${record.weight}kg (Grade ${record.qualityGrade}) has been recorded. Total: KES ${record.totalPrice.toLocaleString()}. Thank you! - Agri Ledger`
        );

        return NextResponse.json({
            success: true,
            record,
            sms: smsResult,
        });
    } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to submit record';
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}
