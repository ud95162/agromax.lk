import {executeQuery} from "@/lib/db.js";

export async function GET() {
    try {
        const categories = await executeQuery({
            query: 'SELECT * FROM categories WHERE isActive=? ORDER BY createdAt DESC',
            values: [true]
        });

        return Response.json({
            success: true,
            message: 'Categories fetched successfully',
            data: categories
        }, { status: 200 });

    } catch (error) {
        console.error('GET Categories Error:', error);
        return Response.json({
            success: false,
            message: 'Failed to fetch categories',
            error: error.message
        }, { status: 500 });
    }
}
