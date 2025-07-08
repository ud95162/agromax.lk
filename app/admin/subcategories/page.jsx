"use client"
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from 'react-hot-toast';

// Custom hooks for better separation of concerns
const useSubCategories = () => {
    const [subCategories, setSubCategories] = useState([]);
    const [categoryNames, setCategoryNames] = useState({});
    const [loading, setLoading] = useState(true);

    const fetchSubCategories = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch("/api/subCategories", {
                method: "GET",
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const json = await response.json();
            const categories = Array.isArray(json.data) ? json.data : [];
            setSubCategories(categories);

            // Fetch category names in parallel
            const categoryIds = [...new Set(categories.map(cat => cat.categoryId))];
            const categoryNamesMap = await fetchCategoryNames(categoryIds);
            setCategoryNames(categoryNamesMap);
        } catch (error) {
            console.error("Error fetching subCategories:", error);
            toast.error("Failed to load sub-categories. Please refresh the page.");
            setSubCategories([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchCategoryNames = async (categoryIds) => {
        const categoryNamesMap = {};

        // Use Promise.allSettled to handle individual failures gracefully
        const results = await Promise.allSettled(
            categoryIds.map(async (id) => {
                const response = await fetch(`/api/category/${id}`);
                if (!response.ok) throw new Error(`Failed to fetch category ${id}`);
                const json = await response.json();
                return { id, name: json.data.name };
            })
        );

        results.forEach((result, index) => {
            const categoryId = categoryIds[index];
            if (result.status === 'fulfilled') {
                categoryNamesMap[categoryId] = result.value.name;
            } else {
                console.error(`Error fetching category ${categoryId}:`, result.reason);
                categoryNamesMap[categoryId] = 'Unknown';
            }
        });

        return categoryNamesMap;
    };

    return { subCategories, categoryNames, loading, fetchSubCategories };
};

const useDeleteCategory = (onSuccess) => {
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteClick = useCallback((category) => {
        setCategoryToDelete(category);
        setDeleteConfirmOpen(true);
    }, []);

    const handleConfirmDelete = useCallback(async () => {
        if (!categoryToDelete) return;

        setIsDeleting(true);
        const authToken = localStorage.getItem("adminToken");

        try {
            const response = await fetch(`/api/subCategories/${categoryToDelete.id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
            });

            if (response.ok) {
                toast.success(`Sub-category "${categoryToDelete.name}" deleted successfully!`);
                onSuccess();
                setDeleteConfirmOpen(false);
                setCategoryToDelete(null);
            } else {
                const errorData = await response.json();
                const errorMessage = errorData.message || "Failed to delete sub-category";
                toast.error(errorMessage);
            }
        } catch (error) {
            console.error("Error deleting category:", error);
            toast.error("Network error. Please check your connection and try again.");
        } finally {
            setIsDeleting(false);
        }
    }, [categoryToDelete, onSuccess]);

    const handleCancelDelete = useCallback(() => {
        setDeleteConfirmOpen(false);
        setCategoryToDelete(null);
    }, []);

    return {
        deleteConfirmOpen,
        categoryToDelete,
        isDeleting,
        handleDeleteClick,
        handleConfirmDelete,
        handleCancelDelete,
    };
};

// Memoized components for better performance
const CategoryImage = React.memo(({ imageUrl, name }) => (
    <div className="relative">
        <Image
            src={imageUrl || "/place-holder.jpeg"}
            alt={name}
            width={50}
            height={50}
            className="rounded-lg object-cover shadow-sm ring-1 ring-gray-200 group-hover:shadow-md group-hover:ring-blue-200 transition-all duration-200"
        />
    </div>
));

const StatusBadge = React.memo(({ isActive }) => (
    <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 ${
            isActive
                ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-600/20'
                : 'bg-gray-100 text-gray-800 ring-1 ring-gray-600/20'
        }`}
    >
    <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
        isActive ? 'bg-emerald-400' : 'bg-gray-400'
    }`} />
        {isActive ? "Active" : "Inactive"}
  </span>
));

const ActionButtons = React.memo(({ category, onEdit, onDelete }) => (
    <div className="inline-flex items-center gap-4 justify-end">
        <svg
            className="w-5 h-5 text-blue-600 hover:text-blue-800 cursor-pointer transition-colors duration-200"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            onClick={() => onEdit(category)}
            role="button"
            aria-label="Edit category"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
        </svg>

        <svg
            className="w-5 h-5 text-red-600 hover:text-red-800 cursor-pointer transition-colors duration-200"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            onClick={() => onDelete(category)}
            role="button"
            aria-label="Delete category"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
        </svg>
    </div>
));

const DeleteConfirmDialog = React.memo(({
                                            isOpen,
                                            categoryName,
                                            isDeleting,
                                            onConfirm,
                                            onCancel
                                        }) => {
    if (!isOpen) return null;

    return (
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
                        Are you sure you want to delete the sub-category "{categoryName}"?
                        This action cannot be undone.
                    </p>
                </div>
                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
});

function SubCategories() {
    const [searchTerm, setSearchTerm] = useState("");
    const router = useRouter();

    const { subCategories, categoryNames, loading, fetchSubCategories } = useSubCategories();

    const {
        deleteConfirmOpen,
        categoryToDelete,
        isDeleting,
        handleDeleteClick,
        handleConfirmDelete,
        handleCancelDelete,
    } = useDeleteCategory(fetchSubCategories);

    useEffect(() => {
        fetchSubCategories();
    }, [fetchSubCategories]);

    // Memoized filtered categories
    const filteredCategories = useMemo(() => {
        if (!Array.isArray(subCategories)) return [];

        return subCategories.filter((category) =>
            category.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [subCategories, searchTerm]);

    // Memoized subcategory finder
    const findSubCategory = useMemo(() => {
        const subCategoryMap = {};
        subCategories.forEach(subCategory => {
            subCategoryMap[subCategory.id] = subCategory.name;
        });
        return (id) => subCategoryMap[id] || 'Unknown';
    }, [subCategories]);

    const handleAddCategory = useCallback(() => {
        router.push("/admin/add-sub-category");
    }, [router]);

    const handleEditCategory = useCallback((category) => {
        router.push(`/admin/edit-sub-category/${category.id}`);
    }, [router]);

    const handleSearchChange = useCallback((e) => {
        setSearchTerm(e.target.value);
    }, []);

    if (loading) {
        return (
            <div className="p-6">
                <div className="flex items-center justify-center h-64">
                    <div className="text-lg text-gray-600">Loading sub-categories...</div>
                </div>
            </div>
        );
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
                        onChange={handleSearchChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
                <button
                    onClick={handleAddCategory}
                    className="adminButton flex items-center gap-2"
                >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
                    </svg>
                    Add Sub-Category
                </button>
            </div>

            <div className="mt-6 overflow-x-auto">
                {filteredCategories.length > 0 ? (
                    <table className="min-w-full bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200/50">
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
                        {filteredCategories.map((category) => (
                            <tr
                                key={category.id}
                                className="group hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30 transition-all duration-200 ease-in-out"
                            >
                                <td className="px-6 py-4 text-center">
                                    <CategoryImage imageUrl={category.imageUrl} name={category.name} />
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {category.subCategoryId ? `${findSubCategory(category.subCategoryId)} > ` : ""}
                                        {category.name}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {categoryNames[category.categoryId] || 'Loading...'}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <StatusBadge isActive={category.isActive} />
                                </td>

                                <td className="px-6 py-4 text-right">
                                    <ActionButtons
                                        category={category}
                                        onEdit={handleEditCategory}
                                        onDelete={handleDeleteClick}
                                    />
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

            <DeleteConfirmDialog
                isOpen={deleteConfirmOpen}
                categoryName={categoryToDelete?.name}
                isDeleting={isDeleting}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </div>
    );
}

export default SubCategories;