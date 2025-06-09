import {extractToken, isAdmin} from "@/lib/utils/auth";
import {executeQuery} from "@/lib/db";

export async function PUT(request, { params }) {
    try {
        const {id} = await params;
        const body = await request.json();
        const { paymentStatus} = body;

        const token = extractToken(request);
        await isAdmin(token);

        // Validate inputs
        if (!id || !paymentStatus) {
            return Response.json({
                success: false,
                message: "Missing order ID or order status"
            }, { status: 400 });
        }

        // Check if order exists
        const orderResult = await executeQuery({
            query: "SELECT * FROM orders WHERE id = ?",
            values: [id]
        });

        if (orderResult.length === 0) {
            return Response.json({
                success: false,
                message: "Order not found"
            }, { status: 404 });
        }

        // Update order status
        await executeQuery({
            query: "UPDATE orders SET paymentStatus = ?, updatedAt = NOW() WHERE id = ?",
            values: [paymentStatus, id]
        });

        return Response.json({
            success: true,
            message: "Payment status updated successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("PUT Payment Status Error:", error);
        return Response.json({
            success: false,
            message: "Failed to update payment status",
            error: error.message
        }, { status: 500 });
    }
}
