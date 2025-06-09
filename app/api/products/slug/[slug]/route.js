import {executeQuery} from "@/lib/db";

export async function GET(request, { params }) {
    try {
        const { slug } = await params;

        if (!slug) {
            return Response.json({
                success: false,
                message: "Product slug is required"
            }, { status: 400 });
        }

        const product = await executeQuery({
            query: 'SELECT * FROM products WHERE slug = ?',
            values: [slug]
        });

        if (product.length === 0) {
            return Response.json({
                success: false,
                message: "Product not found"
            }, { status: 404 });
        }

        return Response.json({
            success: true,
            data: product[0]
        }, { status: 200 });

    } catch (error) {
        console.error("GET Product by slug Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch product",
            error: error.message
        }, { status: 500 });
    }
}
