"use client"
import {useRef, useState} from "react"
import {Plus, Upload, X} from "lucide-react"
import Image from "next/image"
import toast from "react-hot-toast";

function GalleryUpload({images, onChange}) {
    const [uploading, setUploading] = useState(false)
    const fileInputRef = useRef(null)

    const handleFileSelect = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        setUploading(true);
        try {
            const uploadPromises = files.map(async (file) => {
                const formData = new FormData();
                formData.append("file", file);

                const response = await fetch("/api/upload/image", {
                    method: "POST",
                    body: formData,
                });

                if (response.ok) {
                    const data = await response.json();
                    toast.success(`Image uploaded`);
                    return data.imageUrl;
                } else {
                    toast.error(`Failed to upload image`);
                    return null;
                }
            });

            const uploadedUrls = await Promise.all(uploadPromises);
            const validUrls = uploadedUrls.filter((url) => url !== null);
            onChange([...images, ...validUrls]);
        } catch (error) {
            console.error("Error uploading images:", error);
            toast.error("Something went wrong while uploading images : ",  error);
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const handleRemove = (indexToRemove) => {
        const updatedImages = images.filter((_, index) => index !== indexToRemove)
        onChange(updatedImages)
    }

    return (
        <div className="space-y-4">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
            />

            <div className="grid grid-cols-1 2xl:grid-cols-2 [@media(min-width:1700px)]:grid-cols-3 [@media(min-width:1900px)]:grid-cols-4 gap-4">
                {images.map((imageUrl, index) => (
                    <div key={index} className="relative w-fit">
                        <div className="relative h-[250px] w-[250px] rounded-lg overflow-hidden border border-gray-200">
                            <Image
                                src={imageUrl || "/placeholder.svg"}
                                alt={`Gallery image ${index + 1}`}
                                fill
                                className="object-contain"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => handleRemove(index)}
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 bg-red-500 hover:bg-red-600 text-white border-2 border-white shadow-sm
                                        flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors cursor-pointer"
                        >
                            <X className="h-3 w-3"/>
                        </button>

                    </div>
                ))}

                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="h-[250px] w-[250px] border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-1"
                >
                    <div className="flex flex-col items-center gap-1">
                        {uploading ? (
                            <Upload className="h-4 w-4 animate-spin"/>
                        ) : (
                            <Plus className="h-4 w-4"/>
                        )}
                        <span className="text-xs text-gray-600">
              {uploading ? "Uploading..." : "Add Image"}
            </span>
                    </div>
                </button>
            </div>

            {images.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    No feature images added yet. Click "Add Image" to get started.
                </div>
            )}
        </div>
    )
}

export default GalleryUpload;