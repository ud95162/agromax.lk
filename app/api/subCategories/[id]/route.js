import {executeQuery} from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

export async function GET(request, { params }) {
    try {
        const { id } = await params;

        if (!id) {
            return Response.json({
                success: false,
                message: "Sub-category ID is required"
            }, { status: 400 });
        }

        const subCategory = await executeQuery({
            query: 'SELECT * FROM subCategories WHERE id = ?',
            values: [id]
        });

        if (subCategory.length === 0) {
            return Response.json({
                success: false,
                message: "Sub-category not found"
            }, { status: 404 });
        }

        return Response.json({
            success: true,
            data: subCategory[0]
        }, { status: 200 });

    } catch (error) {
        console.error("GET Sub-category by ID Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch sub-category",
            error: error.message
        }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    try {
        const id = params.id;

        if (!id) {
            return Response.json({
                success: false,
                message: "Sub-category ID is required"
            }, { status: 400 });
        }

        const token = extractToken(request);
        await isAdmin(token);

        const body = await request.json();
        const { isActive, imageUrl, categoryId, subCategoryId } = body;

        if (isActive === undefined && imageUrl === undefined && categoryId === undefined) {
            return Response.json({
                success: false,
                message: "At least one field (isActive, imageUrl, or categoryId) must be provided"
            }, { status: 400 });
        }

        const subCategory = await executeQuery({
            query: 'SELECT * FROM subCategories WHERE id = ?',
            values: [id]
        });

        if (subCategory.length === 0) {
            return Response.json({
                success: false,
                message: "Sub-category not found"
            }, { status: 404 });
        }

        const updates = [];
        const values = [];

        if (categoryId !== undefined) {
            const category = await executeQuery({
                query: 'SELECT * FROM categories WHERE id = ?',
                values: [categoryId]
            });

            if (category.length === 0) {
                return Response.json({
                    success: false,
                    message: "Category not found"
                }, { status: 400 });
            }

            updates.push("categoryId = ?");
            values.push(categoryId);
        }

        if (isActive !== undefined) {
            updates.push("isActive = ?");
            values.push(isActive);
        }

        if (imageUrl !== undefined) {
            updates.push("imageUrl = ?");
            values.push(imageUrl);
        }

        if (subCategoryId !== undefined) {
            updates.push("subCategoryId = ?");
            values.push(subCategoryId);
        }

        values.push(id); // For WHERE clause

        const updateQuery = `
            UPDATE subCategories
            SET ${updates.join(", ")}, updatedAt = NOW()
            WHERE id = ?
        `;

        await executeQuery({
            query: updateQuery,
            values
        });

        const updatedSubCategory = await executeQuery({
            query: "SELECT * FROM subCategories WHERE id = ?",
            values: [id]
        });

        return Response.json({
            success: true,
            message: "Sub-category updated successfully",
            data: updatedSubCategory[0]
        }, { status: 200 });

    } catch (error) {
        console.error("PUT Sub-category Error:", error);
        return Response.json({
            success: false,
            message: "Failed to update sub-category",
            error: error.message
        }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const id = params.id;

        if (!id) {
            return Response.json({
                success: false,
                message: "Category ID is required"
            }, { status: 400 });
        }

        const token = extractToken(request);
        await isAdmin(token);

        // Check if category exists
        const existingSubCategory = await executeQuery({
            query: "SELECT * FROM subCategories WHERE id = ?",
            values: [id]
        });

        if (existingSubCategory.length === 0) {
            return Response.json({
                success: false,
                message: "Sub-Category not found"
            }, { status: 404 });
        }

        // Delete the category
        await executeQuery({
            query: "DELETE FROM subCategories WHERE id = ?",
            values: [id]
        });

        return Response.json({
            success: true,
            message: "Sub-Category deleted successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("DELETE Sub-Category Error:", error);
        return Response.json({
            success: false,
            message: "Failed to delete sub-category",
            error: error.message
        }, { status: 500 });
    }
}
