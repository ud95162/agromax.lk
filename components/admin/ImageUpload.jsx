"use client"
import { useState, useRef } from "react"
import { Upload, X } from "lucide-react"
import Image from "next/image"
import toast from "react-hot-toast";

export function ImageUpload({ value, onChange, isProduct = false }) {
    const [uploading, setUploading] = useState(false)
    const fileInputRef = useRef(null)

    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch("/api/upload/image", {
                method: "POST",
                body: formData,
            });

            if (response.ok) {
                const data = await response.json();
                console.log("Image uploaded", data);
                onChange(data.imageUrl);

                toast.success("Image uploaded successfully 🎉");
            } else {
                const errorData = await response.json();
                toast.error(errorData.error || "Upload failed ❌");
            }
        } catch (error) {
            console.error("Error uploading image:", error);
            toast.error("Something went wrong 😢");
        } finally {
            setUploading(false);
        }
    };

    const handleRemove = () => {
        onChange("")
        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    const aspectRatio = "aspect-square"

    return (
        <div className="space-y-4">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
            />

            <div className={`relative w-[500px] ${aspectRatio} `}>
                {value ? (
                    <>
                        <div className="relative w-full h-full rounded-lg overflow-hidden border">
                            <Image
                                src={value || "/placeholder.svg"}
                                alt="Uploaded image"
                                fill
                                className="object-contain"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={handleRemove}
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs hover:bg-red-700 z-10 cursor-pointer"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="w-full h-full border border-dashed border-gray-300 rounded flex flex-col items-center justify-center gap-2 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                        <Upload className="h-6 w-6" />
                        <span className="text-sm">{uploading ? "Uploading..." : "Upload Image"}</span>
                    </button>
                )}
            </div>
        </div>
    )
}