//api/orders/route.js

import {executeQuery} from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

export async function POST(request) {
    try {
        const body = await request.json();

        const {
            userId,
            productId,
            paymentMethod,
            email,
            shippingName,
            shippingAddress,
            shippingPhone,
            billingName,
            billingAddress,
            billingPhone,
            shipping = 0
        } = body;

        // ✅ Validate required fields
        if (!productId || !shippingAddress || !shippingPhone || !paymentMethod || !email) {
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

        // ✅ Check stock availability
        const availableStock = product.stock > 0 || product.isStock === 1;
        if (!availableStock) {
            return Response.json({
                success: false,
                message: "Product is out of stock"
            }, { status: 400 });
        }

        const regularPrice = parseFloat(product.regularPrice);
        const discountPrice = product.discountPrice !== null ? parseFloat(product.discountPrice) : null;
        const shippingCost = parseFloat(shipping);

        const basePrice = discountPrice !== null && discountPrice > 0
            ? discountPrice
            : regularPrice;

        const totalPrice = basePrice + shippingCost;

        console.log("Total price : ", totalPrice.toFixed(2)); // Optional: to format nicely


        const now = new Date();

        // ✅ Insert order with new structure
        const insertQuery = `
            INSERT INTO orders (
                userId, productId,
                totalPrice, paymentMethod, paymentStatus, orderStatus,
                shippingName, shippingAddress, shippingPhone,
                billingName, billingAddress, billingPhone,
                createdAt, updatedAt
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const insertResult = await executeQuery({
            query: insertQuery,
            values: [
                userId || null,
                productId,
                parseFloat(totalPrice),
                paymentMethod,
                'pending',
                'pending',
                shippingName || null,
                shippingAddress || null,
                shippingPhone || null,
                billingName || null,
                billingAddress || null,
                billingPhone || null,
                now,
                now
            ]
        });

        // ✅ Reduce product stock
        if (product.stock > 0) {
            await executeQuery({
                query: "UPDATE products SET stock = stock - 1 WHERE id = ?",
                values: [productId]
            });
        }

        // ✅ Return created order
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
        const {searchParams} = new URL(request.url);

        // Get and convert query params
        const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
        const size = Math.max(1, Math.min(100, parseInt(searchParams.get("size")) || 10));

        const offset = (page - 1) * size;

        // Validate integers
        if (!Number.isInteger(size) || !Number.isInteger(offset) || size <= 0 || offset < 0) {
            return Response.json({
                success: false,
                message: "Invalid pagination values"
            }, {status: 400});
        }

        const totalResult = await executeQuery({
            query: "SELECT COUNT(*) as total FROM orders"
        });

        const total = totalResult[0].total;

        // Build query directly (safe since we validated integers above)
        const orders = await executeQuery({
            query: `SELECT *
                    FROM orders
                    ORDER BY createdAt DESC LIMIT ${size}
                    OFFSET ${offset}`
        });

        return Response.json({
            success: true,
            page,
            size,
            total,
            totalPages: Math.ceil(total / size),
            data: orders
        }, {status: 200});

    } catch (error) {
        console.error("GET Orders Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch orders",
            error: error.message
        }, {status: 500});
    }
}
