import {executeQuery} from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

export async function GET(request, { params }) {
    try {
        const id = params.id;

        if (!id) {
            return Response.json({
                success: false,
                message: "Order ID is required"
            }, { status: 400 });
        }

        const orderResult = await executeQuery({
            query: 'SELECT * FROM orders WHERE id = ?',
            values: [id]
        });

        if (orderResult.length === 0) {
            return Response.json({
                success: false,
                message: "Order not found"
            }, { status: 404 });
        }

        return Response.json({
            success: true,
            data: orderResult[0]
        }, { status: 200 });

    } catch (error) {
        console.error("GET Order by ID Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch order",
            error: error.message
        }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    try {
        const orderId = params.id;
        const body = await request.json();
        const { orderStatus} = body;

        const token = extractToken(request);
        await isAdmin(token);

        // Validate inputs
        if (!orderId || !orderStatus) {
            return Response.json({
                success: false,
                message: "Missing order ID or order status"
            }, { status: 400 });
        }

        // Check if order exists
        const orderResult = await executeQuery({
            query: "SELECT * FROM orders WHERE id = ?",
            values: [orderId]
        });

        if (orderResult.length === 0) {
            return Response.json({
                success: false,
                message: "Order not found"
            }, { status: 404 });
        }

        // Update order status
        await executeQuery({
            query: "UPDATE orders SET orderStatus = ?, updatedAt = NOW() WHERE id = ?",
            values: [orderStatus, orderId]
        });

        return Response.json({
            success: true,
            message: "Order status updated successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("PUT Order Status Error:", error);
        return Response.json({
            success: false,
            message: "Failed to update order status",
            error: error.message
        }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const orderId = params.id;

        const token = extractToken(request);
        await isAdmin(token);

        if (!orderId) {
            return Response.json({
                success: false,
                message: "Order ID is required"
            }, { status: 400 });
        }

        // Check if order exists
        const order = await executeQuery({
            query: "SELECT * FROM orders WHERE id = ?",
            values: [orderId]
        });

        if (order.length === 0) {
            return Response.json({
                success: false,
                message: "Order not found"
            }, { status: 404 });
        }

        // Delete order
        await executeQuery({
            query: "DELETE FROM orders WHERE id = ?",
            values: [orderId]
        });

        return Response.json({
            success: true,
            message: "Order deleted successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("DELETE Order Error:", error);
        return Response.json({
            success: false,
            message: "Failed to delete order",
            error: error.message
        }, { status: 500 });
    }
}