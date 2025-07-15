import {executeQuery} from "@/lib/db";

export async function GET(request, { params }) {
    try {
        const {slug} = await params;

        if (!slug) {
            return Response.json({
                success: false,
                message: "Category slug is required"
            }, { status: 400 });
        }

        const category = await executeQuery({
            query: 'SELECT * FROM categories WHERE slug = ?',
            values: [slug]
        });

        if (category.length === 0) {
            return Response.json({
                success: false,
                message: "Category not found"
            }, { status: 404 });
        }

        const subCategories = await executeQuery({
            query: 'SELECT * FROM subcategories where categoryId = ? AND isActive = ?',
            values: [category[0].id, true]
        })

        return Response.json({
            success: true,
            data: subCategories
        }, { status: 200 });

    } catch (error) {
        console.error("GET Sub-Categories by category slug Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch category",
            error: error.message
        }, { status: 500 });
    }
}
