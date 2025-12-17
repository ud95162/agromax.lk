//api/orders/route.js

import { executeQuery } from "@/lib/db";
import { sendEmail } from "@/lib/mailer";
import { getConnection } from '@/lib/db';

export async function POST(request) {
    const connection = await getConnection();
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

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return Response.json({ success: false, message: "Invalid email format" }, { status: 400 });
        }

        // Generate order number
        const today = new Date();
        const dateString = today.getFullYear().toString() +
            (today.getMonth() + 1).toString().padStart(2, '0') +
            today.getDate().toString().padStart(2, '0');

        // Get today's order count to generate sequential number
        const [todayOrderCount] = await connection.execute(`
            SELECT COUNT(*) as count FROM orders 
            WHERE DATE(createdAt) = CURDATE()
        `);

        const sequentialNumber = (todayOrderCount[0].count + 1).toString().padStart(3, '0');
        const orderNumber = `ORD${dateString}${sequentialNumber}`;

        console.log('📋 Generated order number:', orderNumber);

        // Insert order
        const [orderResult] = await connection.execute(`
            INSERT INTO orders (userId, totalPrice, paymentMethod, paymentStatus, orderStatus,
                                shippingName, shippingAddress, shippingPhone,
                                billingName, billingAddress, billingPhone, email, orderNumber)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
            email || null,
            orderNumber
        ]);

        const orderId = orderResult.insertId;
        const itemsToSave = [];
        let orderItemsDetails = [];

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

            if (product.stock >= quantity) {
                await connection.execute(
                    "UPDATE products SET stock = ? WHERE id = ?",
                    [product.stock - quantity, product.id]
                );
            } else {
                await connection.rollback();
                return Response.json({
                    success: false,
                    message: `Insufficient stock for product: ${product.name}`
                }, { status: 400 });
            }

            itemsToSave.push([orderId, item.id, quantity, price]);

            // Store item details for email
            orderItemsDetails.push({
                name: product.name,
                quantity: quantity,
                price: price,
                total: quantity * price
            });
        }

        for (const item of itemsToSave) {
            await connection.execute(
                "INSERT INTO order_items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)",
                item
            );
        }

        await connection.commit();

        console.log('📧 Processing order confirmation emails for Order #', orderId);

        // Send email to admin
        const adminHtmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <div style="background-color: #049047; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px;">New Order Received</h1>
                    <p style="margin: 10px 0 0 0; font-size: 18px;">Order ${orderNumber}</p>
                </div>
                
                <div style="padding: 20px; background-color: #f9f9f9;">
                    <h2 style="color: #049047; margin-bottom: 20px;">Order Details</h2>
                    
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; width: 150px; border: 1px solid #ddd;">Order Number:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${orderNumber}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; width: 150px; border: 1px solid #ddd;">Order ID:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">#${orderId}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Customer Email:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${email}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Total Amount:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">Rs. ${parseFloat(totalPrice).toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Payment Method:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${paymentMethod}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Payment Status:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${paymentStatus}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Order Status:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${orderStatus}</td>
                        </tr>
                    </table>

                    <h3 style="color: #049047; margin-bottom: 15px;">Shipping Information</h3>
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; width: 150px; border: 1px solid #ddd;">Name:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${shippingName || 'N/A'}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Address:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${shippingAddress}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Phone:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${shippingPhone}</td>
                        </tr>
                    </table>
                    <h3 style="color: #049047; margin-bottom: 15px;">Billing Information</h3>
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; width: 150px; border: 1px solid #ddd;">Name:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${billingName || 'N/A'}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Address:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${billingAddress}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; background-color: #e8f5e8; font-weight: bold; border: 1px solid #ddd;">Phone:</td>
                            <td style="padding: 10px; background-color: white; border: 1px solid #ddd;">${billingPhone}</td>
                        </tr>
                    </table>
                    <h3 style="color: #049047; margin-bottom: 15px;">Order Items</h3>
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                        <tr style="background-color: #049047; color: white;">
                            <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Product</th>
                            <th style="padding: 12px; text-align: center; border: 1px solid #ddd;">Quantity</th>
                            <th style="padding: 12px; text-align: right; border: 1px solid #ddd;">Price</th>
                            <th style="padding: 12px; text-align: right; border: 1px solid #ddd;">Total</th>
                        </tr>
                        ${orderItemsDetails.map(item => `
                            <tr>
                                <td style="padding: 10px; border: 1px solid #ddd; background-color: white;">${item.name}</td>
                                <td style="padding: 10px; border: 1px solid #ddd; background-color: white; text-align: center;">${item.quantity}</td>
                                <td style="padding: 10px; border: 1px solid #ddd; background-color: white; text-align: right;">Rs. ${parseFloat(item.price).toFixed(2)}</td>
                                <td style="padding: 10px; border: 1px solid #ddd; background-color: white; text-align: right;">Rs. ${parseFloat(item.total).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                        <tr style="background-color: #f0f0f0; font-weight: bold;">
                            <td colspan="3" style="padding: 12px; border: 1px solid #ddd; text-align: right;">Total:</td>
                            <td style="padding: 12px; border: 1px solid #ddd; text-align: right;">Rs. ${parseFloat(totalPrice).toFixed(2)}</td>
                        </tr>
                    </table>
                    
                    <div style="margin-top: 20px; padding: 15px; background-color: #e8f5e8; border-radius: 4px; border-left: 4px solid #049047;">
                        <p style="margin: 0; font-size: 14px; color: #666;">
                            <strong>Action Required:</strong> Please process this order and update the customer about shipping details.
                        </p>
                    </div>
                </div>
                
                <div style="background-color: #f0f0f0; padding: 15px; border-radius: 0 0 8px 8px; text-align: center; font-size: 12px; color: #666;">
                    <p style="margin: 0;">This email was sent from your website's order system</p>
                    <p style="margin: 5px 0 0 0;">Timestamp: ${new Date().toLocaleString()}</p>
                </div>
            </div>
        `;

        // Send admin email
        console.log('📧 Sending admin email...');
        try {
            const adminEmailResult = await sendEmail({
                to: process.env.ADMIN_EMAIL,
                subject: `New Order ${orderNumber} - Rs. ${parseFloat(totalPrice).toFixed(2)}`,
                html: adminHtmlContent
            });
            console.log('✅ Admin email sent successfully:', adminEmailResult.messageId);
        } catch (adminEmailError) {
            console.error('❌ Failed to send admin email:', adminEmailError);
            // Don't throw - order was created successfully
        }

        // Send customer confirmation email
        const customerHtmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <div style="background-color: #049047; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px;">Order Confirmation</h1>
                    <p style="margin: 10px 0 0 0; font-size: 18px;">Thank you for your order!</p>
                </div>
                
                <div style="padding: 20px;">
                    <p style="font-size: 16px; line-height: 1.6;">Dear ${shippingName || 'Valued Customer'},</p>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        Thank you for your order! We have received your order and it is now being processed. Your order details are below:
                    </p>
                    
                    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin: 20px 0;">
                        <h3 style="color: #049047; margin-top: 0;">Order Summary - ${orderNumber}</h3>
                        <p><strong>Order Date:</strong> ${new Date().toLocaleDateString()}</p>
                        <p><strong>Total Amount:</strong> Rs. ${parseFloat(totalPrice).toFixed(2)}</p>
                        <p><strong>Payment Method:</strong> ${paymentMethod}</p>
                        <p style="margin-bottom: 0;"><strong>Payment Status:</strong> ${paymentStatus}</p>
                    </div>

                    <h3 style="color: #049047;">Order Items:</h3>
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                        <tr style="background-color: #f9f9f9;">
                            <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Product</th>
                            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Qty</th>
                            <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Price</th>
                            <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Total</th>
                        </tr>
                        ${orderItemsDetails.map(item => `
                            <tr>
                                <td style="padding: 10px; border: 1px solid #ddd;">${item.name}</td>
                                <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${item.quantity}</td>
                                <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">Rs. ${parseFloat(item.price).toFixed(2)}</td>
                                <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">Rs. ${parseFloat(item.total).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                        <tr style="background-color: #f9f9f9; font-weight: bold;">
                            <td colspan="3" style="padding: 10px; border: 1px solid #ddd; text-align: right;">Total:</td>
                            <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">Rs. ${parseFloat(totalPrice).toFixed(2)}</td>
                        </tr>
                    </table>

                    <h3 style="color: #049047;">Shipping Information:</h3>
                    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin: 20px 0;">
                        <p style="margin: 5px 0;"><strong>Name:</strong> ${shippingName || 'N/A'}</p>
                        <p style="margin: 5px 0;"><strong>Address:</strong> ${shippingAddress}</p>
                        <p style="margin: 5px 0;"><strong>Phone:</strong> ${shippingPhone}</p>
                    </div>
                    
                    <div style="background-color: #e8f5e8; padding: 15px; border-radius: 4px; border-left: 4px solid #049047; margin: 20px 0;">
                        <p style="margin: 0; font-size: 14px;">
                            <strong>What's Next?</strong><br>
                            We will process your order within 24-48 hours and send you tracking information once your order ships.
                        </p>
                    </div>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        If you have any questions about your order, please contact our customer service team.
                    </p>
                    
                    <p style="font-size: 16px; line-height: 1.6;">
                        Thank you for choosing us!<br>
                        <strong>Agromax Team</strong>
                    </p>
                </div>
                
                <div style="background-color: #f0f0f0; padding: 15px; border-radius: 0 0 8px 8px; text-align: center; font-size: 12px; color: #666;">
                    <p style="margin: 0;">This is an automated order confirmation email</p>
                    <p style="margin: 5px 0 0 0;">Order ${orderNumber} | ${new Date().toLocaleString()}</p>
                </div>
            </div>
        `;

        console.log('📧 Sending customer confirmation email to:', email);
        try {
            const customerEmailResult = await sendEmail({
                to: email,
                subject: `Order Confirmation ${orderNumber} - Thank you for your purchase!`,
                html: customerHtmlContent
            });
            console.log('✅ Customer email sent successfully:', customerEmailResult.messageId);
        } catch (customerEmailError) {
            console.error('❌ Failed to send customer email:', customerEmailError);
            // Don't throw - order was created successfully
        }

        return Response.json({
            success: true,
            message: "Order placed successfully",
            orderId: orderId,
            orderNumber: orderNumber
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
        connection.release();
    }
}

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        // Get and convert query params
        const page = Math.max(1, parseInt(searchParams.get("page")) || 1);
        const size = Math.max(1, Math.min(100, parseInt(searchParams.get("size")) || 10));

        const offset = (page - 1) * size;

        // Validate integers
        if (!Number.isInteger(size) || !Number.isInteger(offset) || size <= 0 || offset < 0) {
            return Response.json({
                success: false,
                message: "Invalid pagination values"
            }, { status: 400 });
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