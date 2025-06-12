//api/orders/route.js

import {executeQuery} from "@/lib/db";

import { getConnection } from '@/lib/db'; // Update this based on your db connection setup

export async function POST(request) {
    const connection = await getConnection(); // getConnection should return a single DB connection
    await connection.beginTransaction();

    try {
        const body = await request.json();

        const {
            userId,
            paymentMethod,
            billingName,
            billingAddress,
            billingPhone,
            shippingName,
            shippingAddress,
            shippingPhone,
            sameAsBilling,
            totalPrice,
            paymentStatus,
            orderStatus,
            orderItems,
            isCart,
            email,
            qty,
        } = body;

        if (!shippingAddress || !shippingPhone || !paymentMethod || !email) {
            return Response.json({ success: false, message: "Missing required fields" }, { status: 400 });
        }

        // Insert order
        const [orderResult] = await connection.execute(`
            INSERT INTO orders (userId, totalPrice, paymentMethod, paymentStatus, orderStatus,
                                shippingName, shippingAddress, shippingPhone,
                                billingName, billingAddress, billingPhone, email)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            userId || null,
            parseFloat(totalPrice),
            paymentMethod,
            paymentStatus,
            orderStatus,
            shippingName || null,
            shippingAddress || null,
            shippingPhone || null,
            billingName || null,
            billingAddress || null,
            billingPhone || null,
            email || null
        ]);

        const orderId = orderResult.insertId;
        const itemsToSave = [];

        for (const item of orderItems) {
            const [products] = await connection.execute(
                "SELECT * FROM products WHERE id = ?",
                [item.id]
            );

            if (products.length === 0) {
                await connection.rollback();
                return Response.json({ success: false, message: "Product not found" }, { status: 404 });
            }

            const product = products[0];
            const quantity = isCart ? item.quantity : qty;
            const price = isCart ? item.price : (item.discountPrice || item.regularPrice);

            if (product.isStock && product.stock >= quantity) {
                await connection.execute(
                    "UPDATE products SET stock = ? WHERE id = ?",
                    [product.stock - quantity, product.id]
                );
            } else {
                await connection.rollback();
                return Response.json({
                    success: false,
                    message: `Insufficient stock for product: ${item.name}`
                }, { status: 400 });
            }

            itemsToSave.push([orderId, item.id, quantity, price]);
        }

        for (const item of itemsToSave) {
            await connection.execute(
                "INSERT INTO order_items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)",
                item
            );
        }

        await connection.commit();

        return Response.json({
            success: true,
            message: "Order placed successfully",
        }, { status: 201 });

    } catch (error) {
        await connection.rollback();
        console.error("Transaction Failed:", error);
        return Response.json({
            success: false,
            message: "Failed to place order",
            error: error.message
        }, { status: 500 });
    } finally {
        connection.release(); // Always release the connection back to the pool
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
