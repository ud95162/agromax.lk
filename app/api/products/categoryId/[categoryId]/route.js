import {executeQuery} from "@/lib/db";

export async function GET(request, { params }) {
    try {
        const {categoryId} = await params;

        if (!categoryId) {
            return Response.json({
                success: false,
                message: "Category ID is required"
            }, { status: 400 });
        }

        const subCategories = await executeQuery({
            query: 'SELECT * FROM subCategories WHERE categoryId = ?',
            values: [categoryId]
        });

        let products = [];

        if (subCategories) {
            for (const subCategory of subCategories) {
                const productsToAdd = await executeQuery({
                    query: 'SELECT * FROM products WHERE subCategoryId = ?',
                    values: [subCategory.id]
                });

                products = [...products, ...productsToAdd];
            }
        }

        return Response.json({
            success: true,
            data: products
        }, { status: 200 });

    } catch (error) {
        console.error("GET Product by category ID Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch product",
            error: error.message
        }, { status: 500 });
    }
}