import {NextResponse} from "next/server";
import db from "/lib/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function POST(request) {
    try {
        const req = await request.json();

        if (!req.email || !req.password) {
            return NextResponse.json(
                {error: "User ID and password are required"},
                {status: 400}
            )
        }

        const user = await db.executeQuery({
            query: `SELECT * FROM users  WHERE email = ?`,
            values: [req.email]
        });

        if (!user.length >0) {
            return NextResponse.json(
                {error: "User not found"},
                {status: 404}
            )
        }

        console.log("Password from req:", req.password);
        console.log("Password from DB:", user.password);

        const isPasswordCorrect = await bcrypt.compare(req.password, user[0].password);

        if (!isPasswordCorrect) {
            return NextResponse.json(
                {error: "Invalid password"},
                {status: 401}
            );
        }

        const token = jwt.sign({
                username: user[0].name,
                email: user[0].email,
                role: user[0].role,
            },
            process.env.JWT_SECRET || "dafvgaefveaqwertyuioplkjhgfdsazxcvbnm,.",
            {
                expiresIn: "7d",
            }
        );

        return NextResponse.json({
                message: "Login success",
                token: token,
                user: user[0]
            },
            {status: 200}
        );

    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json(
            {error: "Something went wrong"},
            {status: 500}
        );
    }
}