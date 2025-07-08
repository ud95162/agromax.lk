import { NextResponse } from 'next/server';
import db from '@/lib/db'; // Adjust the import path if needed

export async function GET() {
    try {
        const products = await db.executeQuery({
            query: 'SELECT * FROM products WHERE isFeatured = ?',
            values: [true],
        });

        return NextResponse.json({ products });
    } catch (error) {
        console.error('Error fetching featured products:', error);
        return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
    }
}
