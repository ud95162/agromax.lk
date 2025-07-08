//api/category/route.js

import {executeQuery} from "@/lib/db";
import {extractToken, isAdmin} from "@/lib/utils/auth";

export async function POST(request){
    try {
        const token = extractToken(request);
        await isAdmin(token);

        const body = await request.json();
        const { name, imageUrl, isActive = true } = body;

        if (!name) {
            return Response.json({
                success: false,
                message: 'Name is required'
            }, { status: 400 });
        }

        const existingCategory = await executeQuery({
            query: 'SELECT id FROM categories WHERE name = ?',
            values: [name]
        });

        if (existingCategory.length > 0) {
            return Response.json({
                success: false,
                message: 'Category with this slug already exists'
            }, { status: 409 });
        }

        const slug = name.toLowerCase().replace(/\s+/g, "-");

        const result = await executeQuery({
            query: `INSERT INTO categories (name, slug, imageUrl, isActive, createdAt, updatedAt)
              VALUES (?, ?, ?, ?, NOW(), NOW())`,
            values: [name, slug, imageUrl || null, isActive]
        });

        // Fetch the created category
        const newCategory = await executeQuery({
            query: 'SELECT * FROM categories WHERE id = ?',
            values: [result.insertId]
        });

        return Response.json({
            success: true,
            message: 'Category created successfully',
            data: newCategory[0]
        }, { status: 201 });

    } catch (error) {
        console.error('POST Categories Error:', error);
        return Response.json({
            success: false,
            message: 'Failed to create category',
            error: error.message
        }, { status: 500 });
    }
}

export async function GET() {
    try {
        const categories = await executeQuery({
            query: 'SELECT * FROM categories ORDER BY createdAt DESC'
        });

        return Response.json({
            success: true,
            message: 'Categories fetched successfully',
            data: categories
        }, { status: 200 });

    } catch (error) {
        console.error('GET Categories Error:', error);
        return Response.json({
            success: false,
            message: 'Failed to fetch categories',
            error: error.message
        }, { status: 500 });
    }
}
