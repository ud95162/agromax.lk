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
        subCategoryId: null,
    })
    const [loading, setLoading] = useState(false)
    const [categories, setCategories] = useState([])
    const [subCategories, setSubCategories] = useState([])

    const router = useRouter();

    useEffect(() => {
        console.log("category :", category);
        if (category) {
            setFormData({
                name: category.name || "",
                imageUrl: category.imageUrl || "",
                isActive: category.isActive !== undefined ? category.isActive : true,
                categoryId: category.categoryId || null,
                subCategoryId: category.subCategoryId || null,
            })
        } else {
            setFormData({
                name: "",
                imageUrl: "",
                isActive: true,
                categoryId: null,
                subCategoryId: null,
            })
        }
    }, [category])

    useEffect(() => {
        fetchCategories()
        fetchSubCategories()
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

    const fetchSubCategories = async () => {
        try {
            const response = await fetch("/api/subCategories", {
                method: "GET",
            })
            const json = await response.json();
            const data = json.data;
            setSubCategories(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error("Error fetching categories:", error)
            toast.error("Failed to load categories. Please refresh the page.")
            setSubCategories([])
        }
    }

    // Handle subcategory selection change
    const handleSubCategoryChange = (e) => {
        const selectedSubCategoryId = e.target.value ? parseInt(e.target.value) : null;

        if (selectedSubCategoryId === -1) {
            // Remove subcategory option selected
            setFormData({
                ...formData,
                subCategoryId: null,
                categoryId: null
            });
        } else if (selectedSubCategoryId) {
            // Find the selected subcategory and get its parent category
            const selectedSubCategory = subCategories.find(sub => sub.id === selectedSubCategoryId);
            if (selectedSubCategory) {
                setFormData({
                    ...formData,
                    subCategoryId: selectedSubCategoryId,
                    categoryId: selectedSubCategory.categoryId
                });
            }
        } else {
            // No subcategory selected
            setFormData({
                ...formData,
                subCategoryId: null
            });
        }
    };

    // Handle category selection change
    const handleCategoryChange = (e) => {
        const selectedCategoryId = e.target.value ? parseInt(e.target.value) : null;
        setFormData({
            ...formData,
            categoryId: selectedCategoryId
        });
    };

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

    const getCategoryName = (id) =>{
        const categoryToFind = categories.find(category => category.id === id)
        return categoryToFind ? categoryToFind.name : null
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
                                <label htmlFor="subCategoryId" className="block text-sm font-medium text-gray-700">
                                    Select Sub-Category
                                </label>
                                <select
                                    id="subCategoryId"
                                    value={formData.subCategoryId || ""}
                                    onChange={handleSubCategoryChange}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select a sub-category</option>
                                    {(subCategories.filter(category => category.subCategoryId === null)).map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {`${getCategoryName(cat.categoryId)} >`}   {cat.name}
                                        </option>
                                    ))}
                                    {formData.subCategoryId && (
                                        <option value={-1} className="text-red-600">
                                            Remove selected subcategory
                                        </option>
                                    )}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700">
                                    Select Category
                                </label>
                                <select
                                    id="categoryId"
                                    value={formData.categoryId || ""}
                                    onChange={handleCategoryChange}
                                    className={`w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                        formData.subCategoryId ? 'bg-gray-100 cursor-not-allowed' : ''
                                    }`}
                                    disabled={!!formData.subCategoryId}
                                    required
                                >
                                    <option value="">Select a category</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                {formData.subCategoryId && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Category is automatically selected based on the chosen subcategory
                                    </p>
                                )}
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