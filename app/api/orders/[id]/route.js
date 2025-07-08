import {executeQuery} from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

export async function GET(request, { params }) {
    try {
        const {id} = await params;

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
        const {id} = await params;
        const body = await request.json();
        const { orderStatus} = body;

        const token = extractToken(request);
        await isAdmin(token);

        // Validate inputs
        if (!id || !orderStatus) {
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
            query: "UPDATE orders SET orderStatus = ?, updatedAt = NOW() WHERE id = ?",
            values: [orderStatus, id]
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
        const id = params.id;

        const token = extractToken(request);
        await isAdmin(token);

        if (!id) {
            return Response.json({
                success: false,
                message: "Order ID is required"
            }, { status: 400 });
        }

        // Check if order exists
        const order = await executeQuery({
            query: "SELECT * FROM orders WHERE id = ?",
            values: [id]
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
            values: [id]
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