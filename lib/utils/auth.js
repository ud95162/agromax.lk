import jwt from "jsonwebtoken";
import db from "../db.js";

export function extractToken(request) {
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return {
            error: "Authorization token missing or invalid",
            statusCode: 401
        };
    }
    return authHeader.split("Bearer ")[1];
}


export function verifyToken(token) {
    const secret = process.env.JWT_SECRET || "dafvgaefveaqwertyuioplkjhgfdsazxcvbnm,.";

    if (!secret) {
        throw new Error("Invalid JWT_SECRET");
    }

    try {
        return jwt.verify(token, secret);
    } catch (error) {
        return {
            error: "Invalid or expired token",
            statusCode: 401
        };
    }
}

export async function getUserFromToken(token) {
    const decoded = verifyToken(token);
    const email = decoded.email;

    if (!email) {
        throw new Error("Token does not contain an email");
    }
    const user = await db.executeQuery({
        query: "SELECT * FROM users WHERE email = ?",
        values: [email]
    });

    if (!user) {
        throw new Error("User not found");
    }
    return user;
}

export async function isAdmin(token) {
    console.log("🔐 Checking if user is admin...");

    const decoded = verifyToken(token);
    console.log("✅ Token decoded:", decoded);

    const email = decoded.email;
    const role = decoded.role;

    if (!email) {
        console.error("❌ Token does not contain an email");
        throw new Error("Token does not contain an email");
    }

    console.log("📧 Looking for user with email:", email);
    const userResult = await db.executeQuery({
        query: "SELECT * FROM users WHERE email = ?",
        values: [email]
    });

    if (!userResult || userResult.length === 0) {
        console.error("❌ User not found in database");
        throw new Error("User not found");
    }

    const user = userResult[0];
    console.log("👤 User found:", user);
    console.log("📌 User role from DB:", user.role);
    console.log("📌 Role from token:", role);

    if (user.role !== "admin") {
        console.error("❌ User role in DB is not admin");
        throw new Error("Invalid role");
    }

    if (role !== "admin") {
        console.error("❌ Role in token is not admin");
        throw new Error("Invalid role");
    }

    console.log("✅ User is admin");
    return true;
}


