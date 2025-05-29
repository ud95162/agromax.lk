//api/users/admin/register/routes.js
import {NextResponse} from "next/server";
import db from "/lib/db";
import bcrypt from "bcrypt";
import {sendWelcomeEmail} from "@/lib/mailTemplates/welcomeEmail.js";

// helper to fix date format
const formatDateToSQL = (isoString) => {
    const date = new Date(isoString);
    return date.toISOString().split('T')[0]; // 'YYYY-MM-DD'
};

export async function POST(request) {
    try {
        const requestBody = await request.json();

        // Check required fields
        if (!requestBody.name || !requestBody.email || !requestBody.password) {
            return NextResponse.json(
                {error: "Required fields missing"},
                {status: 400}
            );
        }

        // Check if email already exists
        const emailCheck = await db.executeQuery({
            query: "SELECT id FROM users WHERE email = ?",
            values: [requestBody.email]
        });

        if (emailCheck.length > 0) {
            return NextResponse.json(
                {error: "An account with this email already exists."},
                {status: 409} // Conflict
            );
        }


        // Hash password and format date
        const hashedPassword = await bcrypt.hash(requestBody.password, 8);
        const formattedDOB = formatDateToSQL(requestBody.dateOfBirth);

        const result = await db.executeQuery({
            query: `
                INSERT INTO users (name,
                                   email,
                                   password,
                                   contactNumber,
                                   address,
                                   role,
                                   dateOfBirth,
                                   isActive,
                                   createdAt,
                                   updatedAt)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            `,
            values: [
                requestBody.name,
                requestBody.email,
                hashedPassword,
                requestBody.contactNumber,
                requestBody.address,
                "admin",
                formattedDOB,
                true
            ]
        });


        // Get the newly created user
        const newUserQuery = await db.executeQuery({
            query: "SELECT * FROM users WHERE id = ?",
            values: [result.insertId]
        });

        const newUser = newUserQuery[0];

        if (!newUser) {
            return NextResponse.json(
                {error: "Failed to retrieve created user"},
                {status: 500}
            );
        }

        // Send welcome email in background (don't block the response)
        console.log("Attempting to send welcome email...");
        sendWelcomeEmail(newUser.email, newUser.name)
            .then(() => {
                console.log("Welcome email sent successfully!");
            })
            .catch((emailError) => {
                console.error("Failed to send welcome email:", emailError);
            });

        // Return success response immediately
        return NextResponse.json({
            message: "User created successfully",
            user: {newUser}
        }, {status: 201});

    } catch (error) {
        console.error("Error creating user:", error);
        return NextResponse.json(
            {error: "Internal server error"},
            {status: 500}
        );
    }
}