import db from "@/lib/db";

export async function DELETE(req, {params}) {
    try {
        const {userId} = await params;

        if (!userId) {
            return new Response(JSON.stringify({ error: "userId is required" }), {
                status: 400,
                headers: { "Content-Type": "application/json" },
            });
        }

        // Find the cart for the user
        const carts = await db.executeQuery({
            query: "SELECT id FROM carts WHERE userId = ?",
            values: [userId],
        });

        if (carts.length === 0) {
            return new Response(JSON.stringify({ error: "Cart not found" }), {
                status: 404,
                headers: { "Content-Type": "application/json" },
            });
        }

        const cartId = carts[0].id;

        // Delete all cart items for this cart
        await db.executeQuery({
            query: "DELETE FROM cart_items WHERE cartId = ?",
            values: [cartId],
        });

        return new Response(JSON.stringify({ message: "Cart cleared successfully" }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });

    } catch (error) {
        return new Response(JSON.stringify({ error: "Failed to clear cart", details: error.message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
}
