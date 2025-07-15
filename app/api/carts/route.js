import db from "@/lib/db";

export async function POST(req) {
    try {
        const body = await req.json();
        const {userId, productId, quantity} = body;

        if (!userId || !productId || !quantity) {
            return new Response(JSON.stringify({error: "userId, productId, and quantity are required"}), {
                status: 400,
                headers: {"Content-Type": "application/json"},
            });
        }

        // 1. Check if user exists
        const user = await db.executeQuery({
            query: "SELECT * FROM users WHERE id = ?",
            values: [userId],
        });

        if (!user || user.length === 0) {
            return new Response(JSON.stringify({error: "User not found"}), {
                status: 404,
                headers: {"Content-Type": "application/json"},
            });
        }

        // 2. Check if cart exists
        const cart = await db.executeQuery({
            query: "SELECT * FROM carts WHERE userId = ?",
            values: [userId],
        });

        let cartId;

        if (cart.length === 0) {
            // 3. No cart → create one
            const newCart = await db.executeQuery({
                query: "INSERT INTO carts (userId) VALUES (?)",
                values: [userId],
            });
            cartId = newCart.insertId;
        } else {
            cartId = cart[0].id;
        }

        // 4. Check if the product is already in the cart
        const cartItem = await db.executeQuery({
            query: "SELECT * FROM cart_items WHERE cartId = ? AND productId = ?",
            values: [cartId, productId],
        });

        if (cartItem.length > 0) {
            // 5. Product exists → update quantity
            await db.executeQuery({
                query: "UPDATE cart_items SET quantity = quantity + ? WHERE cartId = ? AND productId = ?",
                values: [quantity, cartId, productId],
            });
        } else {
            // 6. Product not in cart → insert new item
            await db.executeQuery({
                query: "INSERT INTO cart_items (cartId, productId, quantity) VALUES (?, ?, ?)",
                values: [cartId, productId, quantity],
            });
        }

        return new Response(JSON.stringify({
            message: "Product added to cart successfully",
            cartId: cartId,
        }), {
            status: 200,
            headers: {"Content-Type": "application/json"},
        });

    } catch (error) {
        console.error("Error:", error);
        return new Response(JSON.stringify({
            error: "Internal server error",
            details: error.message
        }), {
            status: 500,
            headers: {"Content-Type": "application/json"},
        });
    }
}


export async function PUT(req) {
    try {
        const body = await req.json();
        const {userId, productId, newQuantity} = body;

        if (!userId || !productId || !newQuantity) {
            return new Response(JSON.stringify({error: "userId, productId, and newQuantity are required"}), {
                status: 400,
                headers: {"Content-Type": "application/json"},
            });
        }

        // 1. Find the user's cart
        const cart = await db.executeQuery({
            query: "SELECT * FROM carts WHERE userId = ?",
            values: [userId],
        });

        if (cart.length === 0) {
            return new Response(JSON.stringify({error: "Cart not found"}), {
                status: 404,
                headers: {"Content-Type": "application/json"},
            });
        }

        const cartId = cart[0].id;

        // 2. Find the cart item
        const cartItem = await db.executeQuery({
            query: "SELECT * FROM cart_items WHERE cartId = ? AND productId = ?",
            values: [cartId, productId],
        });

        if (cartItem.length === 0) {
            return new Response(JSON.stringify({error: "Product not found in cart"}), {
                status: 404,
                headers: {"Content-Type": "application/json"},
            });
        }

        await db.executeQuery({
            query: "UPDATE cart_items SET quantity = ? WHERE cartId = ? AND productId = ?",
            values: [newQuantity, cartId, productId],
        });

        return new Response(JSON.stringify({message: "Cart item updated successfully"}), {
            status: 200,
            headers: {"Content-Type": "application/json"},
        });

    } catch (error) {
        return new Response(JSON.stringify({
            error: "Internal server error",
            details: error.message
        }), {
            status: 500,
            headers: {"Content-Type": "application/json"},
        });
    }
}


export async function DELETE(req) {
    try {
        const body = await req.json();
        const {userId, productId} = body;

        if (!userId || !productId) {
            return new Response(JSON.stringify({error: "userId and productId are required"}), {
                status: 400,
                headers: {"Content-Type": "application/json"},
            });
        }

        // 1. Find user's cart
        const cart = await db.executeQuery({
            query: "SELECT * FROM carts WHERE userId = ?",
            values: [userId],
        });

        if (cart.length === 0) {
            return new Response(JSON.stringify({error: "Cart not found for user"}), {
                status: 404,
                headers: {"Content-Type": "application/json"},
            });
        }

        const cartId = cart[0].id;

        // 2. Delete the cart item
        const result = await db.executeQuery({
            query: "DELETE FROM cart_items WHERE cartId = ? AND productId = ?",
            values: [cartId, productId],
        });

        return new Response(JSON.stringify({message: "Cart item removed successfully"}), {
            status: 200,
            headers: {"Content-Type": "application/json"},
        });

    } catch (error) {
        return new Response(JSON.stringify({
            error: "Failed to delete cart item",
            details: error.message
        }), {
            status: 500,
            headers: {"Content-Type": "application/json"},
        });
    }
}


export async function GET(req) {
    try {
        const {searchParams} = new URL(req.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return new Response(JSON.stringify({error: "userId is required"}), {
                status: 400,
                headers: {"Content-Type": "application/json"},
            });
        }

        // Find cart for user
        const carts = await db.executeQuery({
            query: "SELECT * FROM carts WHERE userId = ?",
            values: [userId],
        });

        if (carts.length === 0) {
            return new Response(JSON.stringify({error: "Cart not found"}), {
                status: 404,
                headers: {"Content-Type": "application/json"},
            });
        }

        const cartId = carts[0].id;

        // Get all cart items with product info including imageUrl
        const cartItems = await db.executeQuery({
            query: `
                SELECT ci.id as itemId, ci.addedAt, ci.quantity, p.id as id,  p.discountprice, p.regularprice, p.imageUrl, p.name
                FROM cart_items ci
                         JOIN products p ON ci.productId = p.id
                WHERE ci.cartId = ?
            `,
            values: [cartId],
        });

        return new Response(JSON.stringify({cartItems}), {
            status: 200,
            headers: {"Content-Type": "application/json"},
        });

    } catch (error) {
        return new Response(JSON.stringify({
            error: "Failed to fetch cart items",
            details: error.message
        }), {
            status: 500,
            headers: {"Content-Type": "application/json"},
        });
    }
}

