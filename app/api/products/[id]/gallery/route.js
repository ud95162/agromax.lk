import {executeQuery} from "@/lib/db";

export async function GET(request, { params }) {
    try {
        const { id } = await params;

        if (!id) {
            return Response.json({
                success: false,
                message: "Product ID is required"
            }, { status: 400 });
        }

        const gallery = await executeQuery({
            query: 'SELECT * FROM gallery WHERE productId = ?',
            values: [id]
        });

        return Response.json({
            success: true,
            data: gallery
        }, { status: 200 });

    } catch (error) {
        console.error("GET gallery by productId Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch gallery images",
            error: error.message
        }, { status: 500 });
    }
}