import {executeQuery} from "@/lib/db";

export async function GET(request, { params }) {
    try {
        const {slug}= await params;

        if (!slug) {
            return Response.json({
                success: false,
                message: "Category slug is required"
            }, { status: 400 });
        }

        const category = await executeQuery({
            query: 'SELECT * FROM subcategories WHERE slug = ?',
            values: [slug]
        });

        if (category.length === 0) {
            return Response.json({
                success: false,
                message: "Category not found"
            }, { status: 404 });
        }

        return Response.json({
            success: true,
            data: category[0]
        }, { status: 200 });

    } catch (error) {
        console.error("GET Sub-Category by slug Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch category",
            error: error.message
        }, { status: 500 });
    }
}
