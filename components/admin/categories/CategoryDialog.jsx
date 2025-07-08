"use client"

import React, {useEffect, useState} from 'react';
import {ImageUpload} from "@/components/admin/ImageUpload";
import {useRouter} from "next/navigation";
import {toast} from "react-hot-toast"; // Add this import

function CategoryDialog({category}) {
    const [formData, setFormData] = useState({
        name: "",
        imageUrl: "",
        isActive: true,
    })
    const [loading, setLoading] = useState(false)
    const router = useRouter();

    useEffect(() => {
        console.log("category :", category);
        if (category) {
            setFormData({
                name: category.name || "",
                imageUrl: category.imageUrl || "",
                isActive: category.isActive !== undefined ? category.isActive : true,
            })
        } else {
            setFormData({
                name: "",
                imageUrl: "",
                isActive: true,
            })
        }
    }, [category])

    const validateForm = () => {
        if (!formData.name.trim()) {
            toast.error("Category name is required")
            return false
        }
        if (formData.name.trim().length < 2) {
            toast.error("Category name must be at least 2 characters long")
            return false
        }
        if (!formData.imageUrl) {
            toast.error("Please upload a category image")
            return false
        }
        return true
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!validateForm()) {
            return
        }

        setLoading(true)

        const authToken = localStorage.getItem("adminToken")
        if (!authToken) {
            toast.error("Authentication required. Please login again.")
            setLoading(false)
            return
        }

        try {
            const url = category ? `/api/category/${category.id}` : "/api/category"
            const method = category ? "PUT" : "POST"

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
                const responseData = await response.json()
                toast.success(
                    category
                        ? `Category "${formData.name}" updated successfully!`
                        : `Category "${formData.name}" created successfully!`
                )

                // Add a small delay to show the success message before navigation
                setTimeout(() => {
                    router.push("/admin/categories")
                }, 1000)
            } else {
                const errorData = await response.json()
                console.error("Error saving category:", errorData)

                // Handle specific error cases
                if (response.status === 401) {
                    toast.error("Session expired. Please login again.")
                } else if (response.status === 403) {
                    toast.error("You don't have permission to perform this action")
                } else if (response.status === 409) {
                    toast.error("A category with this name already exists")
                } else if (response.status === 400) {
                    toast.error(errorData.message || "Please check your input and try again")
                } else {
                    toast.error(errorData.message || `Failed to ${category ? 'update' : 'create'} category`)
                }
            }
        } catch (error) {
            console.error("Error saving category:", error)

            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                toast.error("Network error. Please check your connection and try again.")
            } else {
                toast.error(`Failed to ${category ? 'update' : 'create'} category. Please try again.`)
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="p-6">
            <div className="mb-6">
                <h2 className="text-3xl font-bold">
                    {category ? "Edit Category" : "Add Category"}
                </h2>
                <p className="text-muted-foreground">
                    {category ? "Update category information" : "Create a new category"}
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
                                    Category Name *
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    required
                                    placeholder="Enter category name"
                                />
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
                                <label htmlFor="isActive" className="text-sm text-gray-700">Active Category</label>
                            </div>
                        </div>

                        {/* Right Half - Image Upload */}
                        <div className="flex-1">
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Category Image *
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
                            onClick={() => router.push("/admin/categories")}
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

export default CategoryDialog;