//api/orders/route.js

import {executeQuery} from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

export async function POST(request) {
    try {
        const body = await request.json();
        const {
            userId,
            productId,
            address,
            contactNumber,
            email,
            paymentMethod,
            shipping
        } = body;

        // ✅ Validate required fields
        if (!productId || !address || !contactNumber || !paymentMethod || !email) {
            return Response.json({
                success: false,
                message: "Missing required fields"
            }, { status: 400 });
        }

        // ✅ Check if product exists and get stock info
        const productResult = await executeQuery({
            query: "SELECT * FROM products WHERE id = ?",
            values: [productId]
        });

        if (productResult.length === 0) {
            return Response.json({
                success: false,
                message: "Product not found"
            }, { status: 404 });
        }

        const product = productResult[0];

        // ✅ Check if stock is available
        const availableStock = product.stock > 0 || product.isStock === 1;
        if (!availableStock) {
            return Response.json({
                success: false,
                message: "Product is out of stock"
            }, { status: 400 });
        }

        const totalPrice = ((product.discountPrice && product.discountPrice > 0) ? product.discountPrice : product.regularPrice) + shipping;
        const now = new Date(); // current timestamp

        const insertQuery = `
            INSERT INTO orders (
                userId, productId, address, contactNumber, email,
                totalPrice, paymentMethod, paymentStatus,
                orderStatus, createdAt, updatedAt
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const insertResult = await executeQuery({
            query: insertQuery,
            values: [
                userId || null,
                productId,
                address,
                contactNumber,
                email,
                parseFloat(totalPrice),
                paymentMethod,
                'pending',      // paymentStatus
                'pending',      // orderStatus
                now,
                now
            ]
        });


        // ✅ Optional: Reduce stock by 1 if stock is counted
        if (product.stock > 0) {
            await executeQuery({
                query: "UPDATE products SET stock = stock - 1 WHERE id = ?",
                values: [productId]
            });
        }

        const createdOrder = await executeQuery({
            query: "SELECT * FROM orders WHERE id = ?",
            values: [insertResult.insertId]
        });

        return Response.json({
            success: true,
            message: "Order placed successfully",
            order: createdOrder[0]
        }, { status: 201 });

    } catch (error) {
        console.error("POST Order Error:", error);
        return Response.json({
            success: false,
            message: "Failed to place order",
            error: error.message
        }, { status: 500 });
    }
}


export async function GET(request) {
    try {
        const token = extractToken(request);
        await isAdmin(token);

        const orders = await executeQuery({
            query: 'SELECT * FROM orders',
            values: []
        });

        return Response.json({
            success: true,
            data: orders
        }, { status: 200 });

    } catch (error) {
        console.error("GET Orders Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch orders",
            error: error.message
        }, { status: 500 });
    }
}