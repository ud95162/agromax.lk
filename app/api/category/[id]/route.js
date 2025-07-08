import { executeQuery } from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

export async function GET(request, { params }) {
    try {
        const { id } = await params;

        if (!id) {
            return Response.json({
                success: false,
                message: "Category ID is required"
            }, { status: 400 });
        }

        const category = await executeQuery({
            query: 'SELECT * FROM categories WHERE id = ?',
            values: [id]
        });

        if (category.length === 0) {
            return Response.json({
                success: false,
                message: "Category not found"
            }, { status: 404 });
        }

        return Response.json({
            success: true,
            data: category[0]
        }, { status: 200 });

    } catch (error) {
        console.error("GET Category by ID Error:", error);
        return Response.json({
            success: false,
            message: "Failed to fetch category",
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
                message: "Category ID is required"
            }, { status: 400 });
        }

        const token = extractToken(request);
        await isAdmin(token);

        const body = await request.json();
        const { isActive, imageUrl, name } = body;

        if (isActive === undefined && imageUrl === undefined) {
            return Response.json({
                success: false,
                message: "At least one field (isActive or imageUrl) must be provided"
            }, { status: 400 });
        }

        const category = await executeQuery({
            query: 'SELECT * FROM categories WHERE id = ?',
            values: [id]
        })
        if (category.length === 0) {
            return Response.json({
                success: false,
                message: "Category not found"
            }, { status: 404 });
        }
        // Build dynamic SQL query
        const updates = [];
        const values = [];

        if (isActive !== undefined) {
            updates.push("isActive = ?");
            values.push(isActive);
        }

        if (imageUrl !== undefined) {
            updates.push("imageUrl = ?");
            values.push(imageUrl);
        }

        if (name !== undefined) {
            updates.push("name = ?");
            values.push(name);
        }

        values.push(id); // For WHERE clause

        const updateQuery = `
            UPDATE categories 
            SET ${updates.join(", ")}, updatedAt = NOW() 
            WHERE id = ?
        `;

        await executeQuery({
            query: updateQuery,
            values
        });

        // Fetch updated category
        const updatedCategory = await executeQuery({
            query: "SELECT * FROM categories WHERE id = ?",
            values: [id]
        });

        return Response.json({
            success: true,
            message: "Category updated successfully",
            data: updatedCategory[0]
        }, { status: 200 });

    } catch (error) {
        console.error("PUT Category Error:", error);
        return Response.json({
            success: false,
            message: "Failed to update category",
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
        const existingCategory = await executeQuery({
            query: "SELECT * FROM categories WHERE id = ?",
            values: [id]
        });

        if (existingCategory.length === 0) {
            return Response.json({
                success: false,
                message: "Category not found"
            }, { status: 404 });
        }

        // Delete the category
        await executeQuery({
            query: "DELETE FROM categories WHERE id = ?",
            values: [id]
        });

        return Response.json({
            success: true,
            message: "Category deleted successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("DELETE Category Error:", error);
        return Response.json({
            success: false,
            message: "Failed to delete category",
            error: error.message
        }, { status: 500 });
    }
}