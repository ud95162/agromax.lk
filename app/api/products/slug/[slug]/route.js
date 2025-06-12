import {executeQuery} from "@/lib/db";
import {NextResponse} from "next/server";

// export async function GET(request, { params }) {
//     try {
//         const { slug } = await params;
//
//         if (!slug) {
//             return Response.json({
//                 success: false,
//                 message: "Product slug is required"
//             }, { status: 400 });
//         }
//
//         const product = await executeQuery({
//             query: 'SELECT * FROM products WHERE slug = ?',
//             values: [slug]
//         });
//
//         if (product.length === 0) {
//             return Response.json({
//                 success: false,
//                 message: "Product not found"
//             }, { status: 404 });
//         }
//
//         return Response.json({
//             success: true,
//             data: product[0]
//         }, { status: 200 });
//
//     } catch (error) {
//         console.error("GET Product by slug Error:", error);
//         return Response.json({
//             success: false,
//             message: "Failed to fetch product",
//             error: error.message
//         }, { status: 500 });
//     }
// }

export async function GET(req, { params }) {
    const { slug } = await params;

    // Fetch product first
    const [product] = await executeQuery({
        query: 'SELECT * FROM products WHERE slug = ?',
        values: [slug]
    });

    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const subCategoryId = product.subCategoryId;

    // Parallel fetch
    const [category, subcategory] = await Promise.all([
        executeQuery({ query: 'SELECT * FROM categories WHERE id = (SELECT categoryId FROM subCategories WHERE id = ?)', values: [subCategoryId] }),
        executeQuery({ query: 'SELECT * FROM subCategories WHERE id = ?', values: [subCategoryId] })
    ]);

    let sub2category = null;
    let relatedProducts = [];

    if (subcategory[0]?.subCategoryId) {
        const sub2Id = subcategory[0].subCategoryId;
        const [sub2, related] = await Promise.all([
            executeQuery({ query: 'SELECT * FROM subCategories WHERE id = ?', values: [sub2Id] }),
            executeQuery({ query: 'SELECT * FROM products WHERE subCategoryId = ?', values: [sub2Id] })
        ]);
        sub2category = sub2[0];
        relatedProducts = related;
    } else {
        relatedProducts = await executeQuery({
            query: 'SELECT * FROM products WHERE subCategoryId = ?',
            values: [subCategoryId]
        });
    }

    return NextResponse.json({
        product,
        category: category[0],
        subcategory: subcategory[0],
        sub2category,
        relatedProducts
    });
}

