// Simple in-memory database for the prototype
// In production, replace with Turso/SQLite or PostgreSQL

export interface Record {
    id: string;
    farmerId: string;
    farmerName: string;
    farmerPhone: string;
    weight: number;
    qualityGrade: 'A' | 'B' | 'C' | 'D';
    pricePerKg: number;
    totalPrice: number;
    notes: string;
    createdAt: string;
    smsSent: boolean;
}

export interface Farmer {
    id: string;
    name: string;
    phone: string;
    location: string;
    totalDeliveries: number;
    totalWeight: number;
    createdAt: string;
}

// Grade price mapping (per kg)
export const GRADE_PRICES: Record<string, number> = {
    A: 120,
    B: 95,
    C: 70,
    D: 45,
};

// In-memory data store
const records: Record[] = [];
const farmers: Farmer[] = [
    {
        id: 'F001',
        name: 'James Mwangi',
        phone: '+254712345678',
        location: 'Nyeri County',
        totalDeliveries: 15,
        totalWeight: 450,
        createdAt: '2026-01-15',
    },
    {
        id: 'F002',
        name: 'Mary Wanjiku',
        phone: '+254723456789',
        location: 'Kiambu County',
        totalDeliveries: 22,
        totalWeight: 680,
        createdAt: '2026-01-10',
    },
    {
        id: 'F003',
        name: 'Peter Ochieng',
        phone: '+254734567890',
        location: 'Kisumu County',
        totalDeliveries: 8,
        totalWeight: 240,
        createdAt: '2026-02-05',
    },
    {
        id: 'F004',
        name: 'Grace Akinyi',
        phone: '+254745678901',
        location: 'Nakuru County',
        totalDeliveries: 31,
        totalWeight: 920,
        createdAt: '2025-12-20',
    },
    {
        id: 'F005',
        name: 'David Kimani',
        phone: '+254756789012',
        location: 'Meru County',
        totalDeliveries: 12,
        totalWeight: 360,
        createdAt: '2026-02-18',
    },
];

// Seed some sample records
function seedRecords() {
    if (records.length > 0) return;

    const sampleData = [
        { farmerId: 'F001', weight: 45, grade: 'A' as const, date: '2026-03-09T08:30:00' },
        { farmerId: 'F002', weight: 32, grade: 'B' as const, date: '2026-03-09T09:15:00' },
        { farmerId: 'F003', weight: 28, grade: 'A' as const, date: '2026-03-09T10:00:00' },
        { farmerId: 'F001', weight: 50, grade: 'B' as const, date: '2026-03-08T08:45:00' },
        { farmerId: 'F004', weight: 65, grade: 'A' as const, date: '2026-03-08T11:00:00' },
        { farmerId: 'F005', weight: 38, grade: 'C' as const, date: '2026-03-08T14:30:00' },
        { farmerId: 'F002', weight: 42, grade: 'A' as const, date: '2026-03-07T09:00:00' },
        { farmerId: 'F004', weight: 55, grade: 'B' as const, date: '2026-03-07T10:30:00' },
        { farmerId: 'F003', weight: 20, grade: 'D' as const, date: '2026-03-07T13:00:00' },
        { farmerId: 'F005', weight: 48, grade: 'C' as const, date: '2026-03-06T08:00:00' },
        { farmerId: 'F001', weight: 60, grade: 'A' as const, date: '2026-03-06T10:00:00' },
        { farmerId: 'F002', weight: 35, grade: 'B' as const, date: '2026-03-05T09:30:00' },
    ];

    sampleData.forEach((s, i) => {
        const farmer = farmers.find((f) => f.id === s.farmerId)!;
        const pricePerKg = GRADE_PRICES[s.grade];
        records.push({
            id: `R${String(i + 1).padStart(4, '0')}`,
            farmerId: s.farmerId,
            farmerName: farmer.name,
            farmerPhone: farmer.phone,
            weight: s.weight,
            qualityGrade: s.grade,
            pricePerKg,
            totalPrice: s.weight * pricePerKg,
            notes: '',
            createdAt: s.date,
            smsSent: true,
        });
    });
}

seedRecords();

// Database operations
export function getAllRecords(): Record[] {
    return [...records].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function addRecord(data: {
    farmerId: string;
    weight: number;
    qualityGrade: 'A' | 'B' | 'C' | 'D';
    notes: string;
}): Record {
    const farmer = farmers.find((f) => f.id === data.farmerId);
    if (!farmer) throw new Error('Farmer not found');

    const pricePerKg = GRADE_PRICES[data.qualityGrade];
    const newRecord: Record = {
        id: `R${String(records.length + 1).padStart(4, '0')}`,
        farmerId: data.farmerId,
        farmerName: farmer.name,
        farmerPhone: farmer.phone,
        weight: data.weight,
        qualityGrade: data.qualityGrade,
        pricePerKg,
        totalPrice: data.weight * pricePerKg,
        notes: data.notes,
        createdAt: new Date().toISOString(),
        smsSent: false,
    };

    records.push(newRecord);

    // Update farmer stats
    farmer.totalDeliveries += 1;
    farmer.totalWeight += data.weight;

    return newRecord;
}

export function getAllFarmers(): Farmer[] {
    return [...farmers];
}

export function getFarmerById(id: string): Farmer | undefined {
    return farmers.find((f) => f.id === id);
}

export function addFarmer(data: { name: string; phone: string; location: string }): Farmer {
    const newFarmer: Farmer = {
        id: `F${String(farmers.length + 1).padStart(3, '0')}`,
        name: data.name,
        phone: data.phone,
        location: data.location,
        totalDeliveries: 0,
        totalWeight: 0,
        createdAt: new Date().toISOString().split('T')[0],
    };
    farmers.push(newFarmer);
    return newFarmer;
}

export function getStats() {
    const today = new Date().toISOString().split('T')[0];
    const todaysRecords = records.filter((r) => r.createdAt.startsWith(today));

    const totalWeight = records.reduce((sum, r) => sum + r.weight, 0);
    const totalRevenue = records.reduce((sum, r) => sum + r.totalPrice, 0);
    const todayWeight = todaysRecords.reduce((sum, r) => sum + r.weight, 0);
    const todayRevenue = todaysRecords.reduce((sum, r) => sum + r.totalPrice, 0);

    return {
        totalRecords: records.length,
        totalWeight,
        totalRevenue,
        totalFarmers: farmers.length,
        todayRecords: todaysRecords.length,
        todayWeight,
        todayRevenue,
    };
}

// Mock SMS sending
export function sendSMS(phone: string, message: string): { success: boolean; message: string } {
    console.log(`[SMS Mock] Sending to ${phone}: ${message}`);
    return { success: true, message: `SMS sent to ${phone} (mocked)` };
}
