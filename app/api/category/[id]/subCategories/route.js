import { executeQuery } from "@/lib/db";

export async function GET(request, { params }) {
    try {
        const { id } = await params;

        if (!id) {
            return Response.json({
                success: false,
                message: "Category ID is required"
            }, { status: 400 });
        }

        const subCategories = await executeQuery({
            query: 'SELECT * FROM subCategories WHERE categoryId = ? ORDER BY createdAt DESC',
            values: [id]
        });

        return Response.json({
            success: true,
            message: 'Sub-categories fetched successfully',
            data: subCategories
        }, { status: 200 });

    } catch (error) {
        console.error('GET Sub-Categories Error:', error);
        return Response.json({
            success: false,
            message: 'Failed to fetch sub-categories',
            error: error.message
        }, { status: 500 });
    }
}
