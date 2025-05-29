// api/products/route.js
import { executeQuery } from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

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
            query: "SELECT COUNT(*) as total FROM products"
        });

        const total = totalResult[0].total;

        // Build query directly (safe since we validated integers above)
        const products = await executeQuery({
            query: `SELECT * FROM products ORDER BY createdAt DESC LIMIT ${size} OFFSET ${offset}`
        });

        return Response.json({
            success: true,
            page,
            size,
            total,
            totalPages: Math.ceil(total / size),
            data: products
        }, { status: 200 });

    } catch (error) {
        console.error("GET Products Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch products",
            error: error.message
        }, { status: 500 });
    }
}


export async function POST(request) {
    try {
        const body = await request.json();

        const token = extractToken(request);
        await isAdmin(token);

        // Validate required fields
        const {
            subCategoryId,
            name,
            description,
            shortDescription,
            specification,
            isFeatured = false,
            isStock = true,
            stock = 0,
            isSelling = true,
            imageUrl,
            regularPrice,
            discountPrice
        } = body;

        // Check required fields
        if (!name || !regularPrice) {
            return Response.json({
                success: false,
                message: "Missing required fields: name, regularPrice"
            }, { status: 400 });
        }

        // Validate data types
        if (subCategoryId && !Number.isInteger(parseInt(subCategoryId))) {
            return Response.json({
                success: false,
                message: "subCategoryId must be a valid integer"
            }, { status: 400 });
        }

        if (isNaN(parseFloat(regularPrice))) {
            return Response.json({
                success: false,
                message: "regularPrice must be a valid number"
            }, { status: 400 });
        }

        // Validate discountPrice if provided
        if (discountPrice !== null && discountPrice !== undefined && isNaN(parseFloat(discountPrice))) {
            return Response.json({
                success: false,
                message: "discountPrice must be a valid number if provided"
            }, { status: 400 });
        }

        // Check if slug already exists
        const existingProduct = await executeQuery({
            query: "SELECT id FROM products WHERE slug = ?",
            values: [slug]
        });

        if (existingProduct.length > 0) {
            return Response.json({
                success: false,
                message: "Product with this slug already exists"
            }, { status: 400 });
        }

        // If subCategoryId is provided, check if it exists
        if (subCategoryId) {
            const categoryExists = await executeQuery({
                query: "SELECT id FROM subCategories WHERE id = ?",
                values: [parseInt(subCategoryId)]
            });

            if (categoryExists.length === 0) {
                return Response.json({
                    success: false,
                    message: "SubCategory not found"
                }, { status: 400 });
            }
        }

        const slug = name.toLowerCase().replace(/\s+/g, "-");

        // Insert new product
        const insertQuery = `
            INSERT INTO products (
                subCategoryId, name, description, shortDescription, 
                specification, slug, isFeatured, isStock, stock, 
                isSelling, imageUrl, regularPrice, discountPrice
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            subCategoryId ? parseInt(subCategoryId) : null,
            name,
            description || null,
            shortDescription || null,
            specification || null,
            slug,
            Boolean(isFeatured),
            Boolean(isStock),
            parseInt(stock) || 0,
            Boolean(isSelling),
            imageUrl || null,
            parseFloat(regularPrice),
            discountPrice ? parseFloat(discountPrice) : null
        ];

        const result = await executeQuery({
            query: insertQuery,
            values: values
        });

        // Get the created product
        const newProduct = await executeQuery({
            query: "SELECT * FROM products WHERE id = ?",
            values: [result.insertId]
        });

        return Response.json({
            success: true,
            message: "Product created successfully",
            data: newProduct[0]
        }, { status: 201 });

    } catch (error) {
        console.error("POST Products Error:", error);

        // Handle specific MySQL errors
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return Response.json({
                success: false,
                message: "Invalid subCategoryId - subcategory does not exist"
            }, { status: 400 });
        }

        if (error.code === 'ER_DUP_ENTRY') {
            return Response.json({
                success: false,
                message: "Product with this slug already exists"
            }, { status: 400 });
        }

        return Response.json({
            success: false,
            message: "Failed to create product",
            error: error.message
        }, { status: 500 });
    }
}
