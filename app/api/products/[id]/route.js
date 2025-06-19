//api/products/[slug]/route.js

import {executeQuery} from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

export async function DELETE(request, {params}) {
    try {
        const token = extractToken(request);
        await isAdmin(token); // Make sure only admins can delete

        const {id} = params;

        // Validate ID
        if (!id || isNaN(parseInt(id))) {
            return Response.json({
                success: false,
                message: "Invalid product ID"
            }, {status: 400});
        }

        // Check if product exists
        const existingProduct = await executeQuery({
            query: "SELECT id FROM products WHERE id = ?",
            values: [parseInt(id)]
        });

        if (existingProduct.length === 0) {
            return Response.json({
                success: false,
                message: "Product not found"
            }, {status: 404});
        }

        // Delete the product
        await executeQuery({
            query: "DELETE FROM products WHERE id = ?",
            values: [parseInt(id)]
        });

        return Response.json({
            success: true,
            message: "Product deleted successfully"
        }, {status: 200});

    } catch (error) {
        console.error("DELETE Product Error:", error);
        return Response.json({
            success: false,
            message: "Failed to delete product",
            error: error.message
        }, {status: 500});
    }
}

export async function PUT(request, {params}) {
    try {
        const token = extractToken(request);
        await isAdmin(token); // Only admin can update

        const {id} = await params;
        const productId = parseInt(id);

        if (!productId || isNaN(productId)) {
            return Response.json({
                success: false,
                message: "Invalid product ID"
            }, {status: 400});
        }

        const body = await request.json();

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
            galleryImages,
            warranty,
            code,
            sku
        } = body;

        // Validate required fields
        if (!subCategoryId || !name || !regularPrice) {
            return Response.json({
                success: false,
                message: "Missing required fields: subCategoryId, name, regularPrice"
            }, {status: 400});
        }

        // Validate data types
        if (!Number.isInteger(parseInt(subCategoryId))) {
            return Response.json({
                success: false,
                message: "subCategoryId must be a valid integer"
            }, {status: 400});
        }

        if (isNaN(parseFloat(regularPrice))) {
            return Response.json({
                success: false,
                message: "regularPrice must be a valid number"
            }, {status: 400});
        }

        if (discountPrice !== null && discountPrice !== undefined && isNaN(parseFloat(discountPrice))) {
            return Response.json({
                success: false,
                message: "discountPrice must be a valid number if provided"
            }, {status: 400});
        }

        // Check if product exists
        const existingProduct = await executeQuery({
            query: "SELECT id FROM products WHERE id = ?",
            values: [productId]
        });

        if (existingProduct.length === 0) {
            return Response.json({
                success: false,
                message: "Product not found"
            }, {status: 404});
        }

        // Check if subcategory exists
        const categoryExists = await executeQuery({
            query: "SELECT id FROM subCategories WHERE id = ?",
            values: [parseInt(subCategoryId)]
        });

        if (categoryExists.length === 0) {
            return Response.json({
                success: false,
                message: "SubCategory not found"
            }, {status: 400});
        }

        const slug = name.toLowerCase().replace(/\s+/g, "-");

        // Check for slug conflict (except current product)
        const slugCheck = await executeQuery({
            query: "SELECT id FROM products WHERE slug = ? AND id != ?",
            values: [slug, productId]
        });

        if (slugCheck.length > 0) {
            return Response.json({
                success: false,
                message: "Another product with this slug already exists"
            }, {status: 400});
        }

        // Update product
        const updateQuery = `
            UPDATE products
            SET subCategoryId    = ?,
                name             = ?,
                description      = ?,
                shortDescription = ?,
                specification    = ?,
                slug             = ?,
                isFeatured       = ?,
                isStock          = ?,
                stock            = ?,
                isSelling        = ?,
                imageUrl         = ?,
                regularPrice     = ?,
                discountPrice    = ?,
                warranty = ?,
                code = ?,
                sku = ?
            WHERE id = ?
        `;

        const values = [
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
            sku,
            productId
        ];

        await executeQuery({query: updateQuery, values});

        await executeQuery({
            query: "DELETE FROM gallery WHERE productId = ?",
            values: [productId]
        });

        if (Array.isArray(galleryImages) && galleryImages.length > 0) {
            const insertGalleryQuery = `
                INSERT INTO gallery (productId, imageUrl)
                VALUES ${galleryImages.map(() => '(?, ?)').join(', ')}
            `;

            const galleryValues = galleryImages.flatMap(url => [productId, url]);

            await executeQuery({
                query: insertGalleryQuery,
                values: galleryValues
            });
        }


        // Return updated product
        const updatedProduct = await executeQuery({
            query: "SELECT * FROM products WHERE id = ?",
            values: [productId]
        });

        return Response.json({
            success: true,
            message: "Product updated successfully",
            data: updatedProduct[0]
        }, {status: 200});

    } catch (error) {
        console.error("PUT Product Error:", error);

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return Response.json({
                success: false,
                message: "Invalid subCategoryId - subcategory does not exist"
            }, {status: 400});
        }

        if (error.code === 'ER_DUP_ENTRY') {
            return Response.json({
                success: false,
                message: "Product with this slug already exists"
            }, {status: 400});
        }

        return Response.json({
            success: false,
            message: "Failed to update product",
            error: error.message
        }, {status: 500});
    }
}

export async function GET(request, { params }) {
    try {
        const {id} = await params;

        if (!id) {
            return Response.json({
                success: false,
                message: "Product ID is required"
            }, { status: 400 });
        }

        const product = await executeQuery({
            query: 'SELECT * FROM products WHERE id = ?',
            values: [id]
        });

        if (product.length === 0) {
            return Response.json({
                success: false,
                message: "Product not found"
            }, { status: 404 });
        }

        return Response.json({
            success: true,
            data: product[0]
        }, { status: 200 });

    } catch (error) {
        console.error("GET Product by ID Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch product",
            error: error.message
        }, { status: 500 });
    }
}