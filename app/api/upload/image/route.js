import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

// Define the upload directory outside the project
const UPLOAD_DIR = process.env.UPLOAD_DIR || "/var/www/agromax-uploads";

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
    // const BASE_URL = request.nextUrl.origin
    const BASE_URL = 'http://62.72.56.175:5001'

    const imageUrl = `${BASE_URL}/api/uploads/${uniqueFilename}`;
    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json({ error: "Error uploading file" }, { status: 500 });
  }
}
