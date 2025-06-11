"use client"
import React, {useEffect, useState} from 'react';
import Image from "next/image";
import {useRouter} from "next/navigation";
import toast from 'react-hot-toast';

function SubCategories() {
    const [subCategories, setSubCategories] = useState([])
    const [searchTerm, setSearchTerm] = useState("")
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [categoryToDelete, setCategoryToDelete] = useState(null)
    const [categoryNames, setCategoryNames] = useState([])
    const [isDeleting, setIsDeleting] = useState(false)
    const router = useRouter();

    useEffect(() => {
        fetchSubCategories()
    }, [])

    const fetchSubCategories = async () => {
        try {
            const response = await fetch("/api/subCategories", {
                method: "GET",
            })
            const json = await response.json();
            const data = json.data;
            const categories = Array.isArray(data) ? data : [];
            setSubCategories(categories);

            const categoryIds = [...new Set(categories.map(cat => cat.categoryId))];
            const namePromises = categoryIds.map(async (id) => {
                try {
                    const name = await getCategory(id);
                    return { id, name };
                } catch (error) {
                    console.error(`Error fetching category ${id}:`, error);
                    return { id, name: 'Unknown' };
                }
            });

            const categoryNamesArray = await Promise.all(namePromises);
            const categoryNamesMap = {};
            categoryNamesArray.forEach(({ id, name }) => {
                categoryNamesMap[id] = name;
            });
            setCategoryNames(categoryNamesMap);

        } catch (error) {
            console.error("Error fetching subCategories:", error)
            toast.error("Failed to load sub-categories. Please refresh the page.")
            setSubCategories([])
        }
    }

    const handleAddCategory = () => {
        router.push("/admin/add-sub-category")
    }

    const handleEditCategory = (category) => {
        router.push(`/admin/edit-sub-category/${category.id}`)
    }

    const handleDeleteClick = (category) => {
        setCategoryToDelete(category)
        setDeleteConfirmOpen(true)
    }

    const handleConfirmDelete = async () => {
        if (!categoryToDelete) return

        setIsDeleting(true)
        const authToken = localStorage.getItem("adminToken");

        try {
            const response = await fetch(`/api/subCategories/${categoryToDelete.id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
            })

            if (response.ok) {
                toast.success(`Sub-category "${categoryToDelete.name}" deleted successfully!`)
                fetchSubCategories()
                setDeleteConfirmOpen(false)
                setCategoryToDelete(null)
            } else {
                const errorData = await response.json()
                const errorMessage = errorData.message || "Failed to delete sub-category"
                toast.error(errorMessage)
            }
        } catch (error) {
            console.error("Error deleting category:", error)
            toast.error("Network error. Please check your connection and try again.")
        } finally {
            setIsDeleting(false)
        }
    }

    const handleCancelDelete = () => {
        setDeleteConfirmOpen(false)
        setCategoryToDelete(null)
    }

    const filteredCategories = Array.isArray(subCategories)
        ? subCategories.filter((category) =>
            category.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : []

    const getCategory = async (id) => {
        try {
            const response = await fetch(`/api/category/${id}`, {
                method: "GET",
            })
            const json = await response.json();
            const data = json.data;
            return data.name
        } catch (error) {
            console.error("Error fetching category:", error);
            toast.error(`Failed to load category information for ID: ${id}`)
            return 'Unknown'
        }
    }

    const findSubCategory = (id) => {
        try {
            const subCategory = subCategories.filter((subCategory) => subCategory.id === id)
            console.log("subCategory", subCategory)
            return subCategory[0].name
        }
        catch (error) {
            console.error("Error fetching subcategory:", error);
        }
    }

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Sub-Categories</h1>
                    <p className="text-muted-foreground">Organize your products</p>
                </div>
            </div>
            <div className="flex items-center justify-between mb-6">
                <div className="relative flex-1 max-w-sm">
                    <input
                        type="text"
                        placeholder="Search subCategories..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
                <div
                    onClick={handleAddCategory}
                    className="adminButton"
                >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
                    </svg>
                    Add Sub-Category
                </div>
            </div>

            <div className="mt-6 overflow-x-auto">
                {filteredCategories.length > 0 ? (
                    <table
                        className="min-w-full bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200/50">
                        <thead className="bg-gradient-to-r from-slate-50 to-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Image
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Name
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Category
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Status
                            </th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                        {filteredCategories.map((category, index) => (
                            <tr key={category.id}
                                className="group hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30 transition-all duration-200 ease-in-out">
                                <td className="px-6 py-4 text-center">
                                    <div className="relative">
                                        <Image
                                            src={category.imageUrl || "/place-holder.jpeg"}
                                            alt={category.name}
                                            width={50}
                                            height={50}
                                            className="rounded-lg object-cover shadow-sm ring-1 ring-gray-200 group-hover:shadow-md group-hover:ring-blue-200 transition-all duration-200"
                                        />
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {category.subCategoryId ? `${findSubCategory(category.subCategoryId)} > ` : ""} {category.name}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {categoryNames[category.categoryId] || 'Loading...'}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 ${
                                            category.isActive
                                                ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-600/20'
                                                : 'bg-gray-100 text-gray-800 ring-1 ring-gray-600/20'
                                        }`}>
                                      <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                          category.isActive ? 'bg-emerald-400' : 'bg-gray-400'
                                      }`}></div>
                                        {category.isActive ? "Active" : "Inactive"}
                                    </span>
                                </td>

                                <td className="px-6 py-4 text-right">
                                    <div className="inline-flex items-center gap-4 justify-end">
                                        {/* Edit icon */}
                                        <svg
                                            className="w-5 h-5 text-blue-600 hover:text-blue-800 cursor-pointer transition-colors duration-200"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            onClick={() => handleEditCategory(category)}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                            />
                                        </svg>

                                        {/* Delete icon */}
                                        <svg
                                            className="w-5 h-5 text-red-600 hover:text-red-800 cursor-pointer transition-colors duration-200"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            onClick={() => handleDeleteClick(category)}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                            />
                                        </svg>
                                    </div>

                                </td>
                            </tr>

                        ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="text-center py-8 text-muted-foreground">
                        {searchTerm ? "No subCategories found matching your search." : "No subCategories found."}
                    </div>
                )}
            </div>


            {/* Delete Confirmation Dialog */}
            {deleteConfirmOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
                        <div className="flex items-center mb-4">
                            <div className="flex-shrink-0">
                                <svg
                                    className="h-6 w-6 text-red-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                                    />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <h3 className="text-lg font-medium text-gray-900">
                                    Delete Sub-Category
                                </h3>
                            </div>
                        </div>
                        <div className="mb-6">
                            <p className="text-sm text-gray-500">
                                Are you sure you want to delete the sub-category "{categoryToDelete?.name}"?
                                This action cannot be undone.
                            </p>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={handleCancelDelete}
                                disabled={isDeleting}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={isDeleting}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isDeleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default SubCategories;