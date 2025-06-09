import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

// Define the upload directory outside the project
const UPLOAD_DIR = process.env.UPLOAD_DIR || "/Users/naazz/Downloads/game-topup-uploads"

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Create directory if it doesn't exist
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate a unique filename to prevent overwrites
    const timestamp = Date.now();
    const uniqueFilename = `${timestamp}-${file.name}`;

    // Save the file to the machine path
    await writeFile(join(UPLOAD_DIR, uniqueFilename), buffer);

    // Return the full URL for accessing the image
    // You'll need to replace this with your actual domain in production
    const imageUrl = `http://localhost:3000/api/uploads/${uniqueFilename}`;
    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json({ error: "Error uploading file" }, { status: 500 });
  }
}









// // /api/upload/image/route.js
// import { NextResponse } from "next/server"
// import { writeFile, mkdir } from "fs/promises"
// import { join } from "path"
// import { nanoid } from "nanoid"
//
// // Set upload directory on your local machine
// const UPLOAD_DIR = "/Users/naazz/Desktop/uploads"
//
// export async function POST(request) {
//   try {
//     const formData = await request.formData()
//     const file = formData.get("file")
//
//     if (!file) {
//       return NextResponse.json({ error: "No file provided" }, { status: 400 })
//     }
//
//     if (!file.type.startsWith("image/")) {
//       return NextResponse.json({ error: "File must be an image" }, { status: 400 })
//     }
//
//     if (file.size > 2 * 1024 * 1024) {
//       return NextResponse.json({ error: "File size exceeds 2MB limit" }, { status: 400 })
//     }
//
//     const filename = `${file.name}`
//     await mkdir(UPLOAD_DIR, { recursive: true })
//     const filePath = join(UPLOAD_DIR, filename)
//     await writeFile(filePath, Buffer.from(await file.arrayBuffer()))
//
//     // Return accessible URL via static path (e.g., /static-uploads)
//     const baseUrl = `${request.headers.get('x-forwarded-proto') || 'http'}://${request.headers.get('host')}`
//     const fileUrl = `${baseUrl}/uploads/${filename}`
//
//     return NextResponse.json({
//       url: fileUrl,
//       success: true,
//     })
//   } catch (error) {
//     console.error("Error uploading image:", error)
//     return NextResponse.json({ error: "Failed to upload image" }, { status: 500 })
//   }
// }
