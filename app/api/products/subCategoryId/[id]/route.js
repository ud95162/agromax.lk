import {executeQuery} from "@/lib/db";

export async function GET(request, { params }) {
    try {
        const {id} = await params;

        if (!id) {
            return Response.json({
                success: false,
                message: "Category ID is required"
            }, { status: 400 });
        }

        const products = await executeQuery({
            query: 'SELECT * FROM products WHERE subCategoryId = ?',
            values: [id]
        });

        return Response.json({
            success: true,
            data: products
        }, { status: 200 });

    } catch (error) {
        console.error("GET Product by category ID Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch product",
            error: error.message
        }, { status: 500 });
    }
}