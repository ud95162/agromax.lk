"use client"

import React, {useEffect, useState} from 'react';
import {ImageUpload} from "@/components/admin/ImageUpload";
import {useRouter} from "next/navigation";
import toast from 'react-hot-toast';

function SubCategoryDialog({category}) {
    const [formData, setFormData] = useState({
        name: "",
        imageUrl: "",
        isActive: true,
        categoryId: null,
    })
    const [loading, setLoading] = useState(false)
    const [categories, setCategories] = useState([])

    const router = useRouter();

    useEffect(() => {
        console.log("category :", category);
        if (category) {
            setFormData({
                name: category.name || "",
                imageUrl: category.imageUrl || "",
                isActive: category.isActive !== undefined ? category.isActive : true,
                categoryId: category.categoryId || null,
            })
        } else {
            setFormData({
                name: "",
                imageUrl: "",
                isActive: true,
                categoryId: null,
            })
        }
    }, [category])

    useEffect(() => {
        fetchCategories()
    }, [])

    const fetchCategories = async () => {
        try {
            const response = await fetch("/api/category", {
                method: "GET",
            })
            const json = await response.json();
            const data = json.data;
            setCategories(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error("Error fetching categories:", error)
            toast.error("Failed to load categories. Please refresh the page.")
            setCategories([])
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        // Validation toast
        if (!formData.name.trim()) {
            toast.error("Sub-category name is required")
            setLoading(false)
            return
        }

        if (!formData.categoryId) {
            toast.error("Please select a parent category")
            setLoading(false)
            return
        }

        try {
            const url = category ? `/api/subCategories/${category.id}` : "/api/subCategories"
            const method = category ? "PUT" : "POST"

            const authToken = localStorage.getItem("adminToken")
            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
                body: JSON.stringify({
                    ...formData
                }),
            })

            if (response.ok) {
                const successMessage = category
                    ? `Sub-category "${formData.name}" updated successfully!`
                    : `Sub-category "${formData.name}" created successfully!`

                toast.success(successMessage)
                router.push("/admin/subcategories")
            } else {
                const errorData = await response.json()
                const errorMessage = errorData.message ||
                    (category ? "Failed to update sub-category" : "Failed to create sub-category")
                toast.error(errorMessage)
            }
        } catch (error) {
            console.error("Error saving category:", error)
            toast.error("Network error. Please check your connection and try again.")
        } finally {
            setLoading(false)
        }
    }


    return (
        <div className="p-6">
            <div className="mb-6">
                <h2 className="text-3xl font-bold">
                    {category ? "Edit Sub-Category" : "Add Sub-Category"}
                </h2>
                <p className="text-muted-foreground">
                    {category ? "Update sub-category information" : "Create a new sub-category"}
                </p>
            </div>

            <div className="bg-white p-10 rounded-xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Main Content - Split Layout */}
                    <div className="flex flex-row gap-8">
                        {/* Left Half - Category Name and Active Checkbox */}
                        <div className="flex-1 flex flex-col gap-6">
                            {/* Category Name */}
                            <div className="space-y-1">
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                    Sub-Category Name
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700">
                                    Select Category
                                </label>
                                <select
                                    id="categoryId"
                                    value={formData.categoryId || ""}
                                    onChange={(e) => setFormData({...formData, categoryId: e.target.value ? parseInt(e.target.value) : null})}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                >
                                    <option value="">Select a category</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Active Checkbox */}
                            <div className="flex items-center space-x-2">
                                <input
                                    id="isActive"
                                    type="checkbox"
                                    checked={formData.isActive}
                                    onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <label htmlFor="isActive" className="text-sm text-gray-700">Active Sub-Category</label>
                            </div>
                        </div>

                        {/* Right Half - Image Upload */}
                        <div className="flex-1">
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Sub-Category Image
                                </label>
                                <div className="w-full h-full">
                                    <ImageUpload
                                        value={formData.imageUrl}
                                        onChange={(url) => setFormData({...formData, imageUrl: url})}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex justify-start gap-3 mt-6">
                        <button
                            type="button"
                            onClick={() => router.push("/admin/subcategories")}
                            className="adminButtonCancel"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="adminButton"
                        >
                            {loading ? "Saving..." : category ? "Update" : "Create"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default SubCategoryDialog;