import {executeQuery} from "@/lib/db";

export async function GET(request, { params }) {
    try {
        const { id } = await params;

        if (!id) {
            return Response.json({
                success: false,
                message: "Sub-category ID is required"
            }, { status: 400 });
        }

        const subCategory = await executeQuery({
            query: 'SELECT * FROM subCategories WHERE id = ?',
            values: [id]
        });

        if (subCategory.length === 0) {
            return Response.json({
                success: false,
                message: "Sub-category not found"
            }, { status: 404 });
        }

        const category = await executeQuery({
            query: 'SELECT * FROM categories WHERE id = ?',
            values: [subCategory[0].categoryId]
        })
        return Response.json({
            success: true,
            data: category[0]
        }, { status: 200 });

    } catch (error) {
        console.error("GET category by sub category Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch category",
            error: error.message
        }, { status: 500 });
    }
}
