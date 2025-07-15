//api/subCategories/route.js

import {extractToken, isAdmin} from "@/lib/utils/auth";
import {executeQuery} from "@/lib/db";

export async function POST(request){
    try {
        const token = extractToken(request);
        await isAdmin(token);

        const body = await request.json();
        const { name, imageUrl, isActive = true, categoryId, subCategoryId } = body;

        if (!name || !categoryId) {
            return Response.json({
                success: false,
                message: 'Name and category id are required'
            }, { status: 400 });
        }

        const category = await executeQuery({
            query: 'SELECT id, slug FROM categories WHERE id = ?',
            values: [categoryId]
        })

        if (!category.length > 0) {
            return Response.json({
                success: false,
                message: 'Category does not exist'
            }, { status: 409 });
        }

        if(subCategoryId) {
            const subCategory = await executeQuery({
                query: 'SELECT id, slug FROM subCategories WHERE id = ?',
                values: [subCategoryId]
            })

            if (!subCategory.length > 0) {
                return Response.json({
                    success: false,
                    message: 'Sub-category does not exist'
                }, { status: 409 });
            }
        }
        const result = await executeQuery({
            query: `INSERT INTO subCategories (name, categoryId, imageUrl, isActive, createdAt, updatedAt, subCategoryId )
              VALUES (?, ?, ?, ?, NOW(), NOW(), ?)`,
            values: [name, categoryId, imageUrl || null, isActive, subCategoryId]
        });

        const newSubCategory = await executeQuery({
            query: 'SELECT * FROM subCategories WHERE id = ?',
            values: [result.insertId]
        });

        return Response.json({
            success: true,
            message: 'Category created successfully',
            data: newSubCategory[0]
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
        const subCategories = await executeQuery({
            query: 'SELECT * FROM subCategories ORDER BY createdAt DESC'
        });

        return Response.json({
            success: true,
            message: 'Sub-categories fetched successfully',
            data: subCategories
        }, { status: 200 });

    } catch (error) {
        console.error('GET Sub-Categories Error:', error);
        return Response.json({
            success: false,
            message: 'Failed to fetch sub-categories',
            error: error.message
        }, { status: 500 });
    }
}