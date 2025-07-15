// api/products/route.js
import {executeQuery, getConnection} from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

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
            query: "SELECT COUNT(*) as total FROM products"
        });

        const total = totalResult[0].total;

        // Build query directly (safe since we validated integers above)
        const products = await executeQuery({
            query: `SELECT *
                    FROM products
                    ORDER BY createdAt DESC LIMIT ${size}
                    OFFSET ${offset}`
        });

        return Response.json({
            success: true,
            page,
            size,
            total,
            totalPages: Math.ceil(total / size),
            data: products
        }, {status: 200});

    } catch (error) {
        console.error("GET Products Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch products",
            error: error.message
        }, {status: 500});
    }
}

//add product
export async function POST(request) {
    const connection = await getConnection(); // Start DB connection for transaction

    try {
        const body = await request.json();
        const token = extractToken(request);
        await isAdmin(token);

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
            discountPrice,
            galleryImages = [],
            warranty,
            code,
            sku
        } = body;

        // Validation
        if (!subCategoryId || !name || !regularPrice) {
            return Response.json({
                success: false,
                message: "Missing required fields: subCategoryId, name, regularPrice"
            }, {status: 400});
        }

        if (!Number.isInteger(parseInt(subCategoryId))) {
            return Response.json({success: false, message: "subCategoryId must be a valid integer"}, {status: 400});
        }

        if (isNaN(parseFloat(regularPrice))) {
            return Response.json({success: false, message: "regularPrice must be a valid number"}, {status: 400});
        }

        if (discountPrice !== null && discountPrice !== undefined && isNaN(parseFloat(discountPrice))) {
            return Response.json({
                success: false,
                message: "discountPrice must be a valid number if provided"
            }, {status: 400});
        }

        const slug = name
            .toLowerCase()
            .replace(/["“”'’]/g, "")        // Remove all quotation marks
            .replace(/[\s/|]+/g, "-")       // Replace spaces, slashes, and pipes with hyphens
            .replace(/[,()]+/g, "")         // Remove commas and parentheses
            .replace(/-+/g, "-")            // Replace multiple dashes with single dash
            .replace(/[^a-z0-9-]+/g, "")    // Remove any other characters except a-z, 0-9, and -
            .replace(/^-+|-+$/g, "");       // Trim dashes from start/end

        const existingProduct = await executeQuery({
            query: "SELECT id FROM products WHERE slug = ?",
            values: [slug]
        });

        if (existingProduct.length > 0) {
            return Response.json({success: false, message: "Product with this slug already exists"}, {status: 400});
        }

        const categoryExists = await executeQuery({
            query: "SELECT id FROM subCategories WHERE id = ?",
            values: [parseInt(subCategoryId)]
        });

        if (categoryExists.length === 0) {
            return Response.json({success: false, message: "SubCategory not found"}, {status: 400});
        }

        // Begin transaction
        await connection.beginTransaction();

        const insertProductQuery = `
            INSERT INTO products (subCategoryId, name, description, shortDescription,
                                  specification, slug, isFeatured, isStock, stock,
                                  isSelling, imageUrl, regularPrice, discountPrice, warranty, code, sku)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const productValues = [
            parseInt(subCategoryId),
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
            discountPrice ? parseFloat(discountPrice) : null,
            warranty,
            code,
            sku
        ];

        const [productResult] = await connection.execute(insertProductQuery, productValues);
        const productId = productResult.insertId;

        // Insert gallery images
        if (Array.isArray(galleryImages) && galleryImages.length > 0) {
            const galleryQuery = `INSERT INTO gallery (productId, imageUrl)
                                  VALUES ?`;
            const galleryValues = galleryImages.map(url => [productId, url]);
            await connection.query(galleryQuery, [galleryValues]);
        }

        // Commit transaction
        await connection.commit();

        const [newProduct] = await connection.execute("SELECT * FROM products WHERE id = ?", [productId]);

        return Response.json({
            success: true,
            message: "Product and gallery saved successfully",
            data: newProduct[0]
        }, {status: 201});

    } catch (error) {
        console.error("POST Products Error:", error);

        // Rollback transaction if anything goes wrong
        await connection.rollback();

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return Response.json({
                success: false,
                message: "Invalid subCategoryId - subcategory does not exist"
            }, {status: 400});
        }

        if (error.code === 'ER_DUP_ENTRY') {
            return Response.json({success: false, message: "Product with this slug already exists"}, {status: 400});
        }

        return Response.json({
            success: false,
            message: "Failed to create product",
            error: error.message
        }, {status: 500});

    } finally {
        connection.release(); // Always release connection
    }
}
