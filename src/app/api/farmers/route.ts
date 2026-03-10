import { NextResponse } from 'next/server';
import { getAllFarmers, addFarmer } from '../../lib/db';
import { NextRequest } from 'next/server';

export async function GET() {
    const farmers = getAllFarmers();
    return NextResponse.json({ farmers });
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, phone, location } = body;

        if (!name || !phone || !location) {
            return NextResponse.json(
                { error: 'Missing required fields: name, phone, location' },
                { status: 400 }
            );
        }

        const farmer = addFarmer({ name, phone, location });
        return NextResponse.json({ success: true, farmer });
    } catch {
        return NextResponse.json({ error: 'Failed to add farmer' }, { status: 500 });
    }
}
