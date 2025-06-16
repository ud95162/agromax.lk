import db from "@/lib/db";

export async function GET(req, { params }) {
    const { id } = params;

    try {
        const items = await db.executeQuery({
            query: `
                SELECT 
                    order_items.*, 
                    products.name AS productName, 
                    products.imageUrl AS productImageUrl 
                FROM 
                    order_items 
                JOIN 
                    products 
                ON 
                    order_items.productId = products.id 
                WHERE 
                    order_items.orderId = ?
            `,
            values: [id]
        });

        return new Response(JSON.stringify(items), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });
    } catch (error) {
        console.error("Error fetching order items:", error);
        return new Response(JSON.stringify({ error: "Something went wrong" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
