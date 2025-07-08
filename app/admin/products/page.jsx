"use client"
import React, {useEffect, useState} from 'react';
import Image from "next/image";
import {useRouter} from "next/navigation";
import toast from 'react-hot-toast';

function Products() {
    const [products, setProducts] = useState([])
    const [searchTerm, setSearchTerm] = useState("")
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [productToDelete, setProductToDelete] = useState(null)
    const [page, setPage] = useState(1)
    const [size, setSize] = useState(10)
    const [totalProducts, setTotalProducts] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter();

    useEffect(() => {
        fetchProducts()
    }, [size, page])

    const fetchProducts = async () => {
        setIsLoading(true)
        try {
            const response = await fetch(`/api/products?page=${page}&size=${size}`, {
                method: "GET",
            })

            if (!response.ok) {
                throw new Error(`Failed to fetch products: ${response.status}`)
            }

            const json = await response.json();
            const data = json.data;
            setProducts(Array.isArray(data) ? data : [])
            setTotalProducts(json.total)
            setTotalPages(json.totalPages)
            
        } catch (error) {
            console.error("Error fetching products:", error)
            setProducts([])
            toast.error("Failed to load products. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleAddProduct = () => {
        router.push("/admin/add-product")
    }

    const handleEditCategory = (product) => {
        toast.success(`Opening editor for "${product.name}"`)
        router.push(`/admin/edit-product/${product.slug}`)
    }

    const handleDeleteClick = (product) => {
        setProductToDelete(product)
        setDeleteConfirmOpen(true)
    }

    const handleConfirmDelete = async () => {
        if (!productToDelete) return

        const authToken = localStorage.getItem("adminToken");

        if (!authToken) {
            toast.error("Authentication token not found. Please login again.")
            return
        }

        // Show loading toast
        const loadingToast = toast.loading(`Deleting "${productToDelete.name}"...`)

        try {
            const response = await fetch(`/api/products/${productToDelete.id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
            })

            if (!response.ok) {
                throw new Error(`Failed to delete product: ${response.status}`)
            }

            // Dismiss loading toast and show success
            toast.dismiss(loadingToast)
            toast.success(`"${productToDelete.name}" has been deleted successfully`)

            fetchProducts()
            setDeleteConfirmOpen(false)
            setProductToDelete(null)
        } catch (error) {
            console.error("Error deleting product:", error)

            // Dismiss loading toast and show error
            toast.dismiss(loadingToast)
            toast.error(`Failed to delete "${productToDelete.name}". Please try again.`)
        }
    }

    const handleCancelDelete = () => {
        setDeleteConfirmOpen(false)
        setProductToDelete(null)
        toast.success("Delete operation cancelled")
    }

    const filteredCategories = Array.isArray(products)
        ? products.filter((product) =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : []

    const handleChange = (e) => {
        const newSize = Number(e.target.value)
        setSize(newSize)
        setPage(1) // Reset to first page when changing size
        toast.success(`Page size changed to ${newSize} items`)
    };

    const handlePageChange = (newPage) => {
        setPage(newPage)
        toast.success(`Navigated to page ${newPage}`)
    }

    const handleSearch = (e) => {
        const value = e.target.value
        setSearchTerm(value)

        if (value.trim()) {
            const filteredCount = products.filter((product) =>
                product.name.toLowerCase().includes(value.toLowerCase())
            ).length

            if (filteredCount === 0) {
                toast.error(`No products found matching "${value}"`)
            } else {
                toast.success(`Found ${filteredCount} product${filteredCount === 1 ? '' : 's'} matching "${value}"`)
            }
        }
    }

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Products</h1>
                    <p className="text-muted-foreground">Organize your products</p>
                </div>
            </div>
            <div className="flex items-center justify-between mb-6">
                <div className="relative flex-1 max-w-sm">
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                <div className={"flex flex-row gap-2"}>
                    <div className="flex items-center gap-2">
                        <span>Size:</span>
                        <select
                            className="border border-gray-300 rounded px-2 py-1 text-sm"
                            value={size}
                            onChange={handleChange}
                        >
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="20">20</option>
                            <option value="50">50</option>
                        </select>
                    </div>

                    <div
                        onClick={handleAddProduct}
                        className="adminButton"
                    >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
                        </svg>
                        Add Product
                    </div>
                </div>

            </div>

            <div className="mt-6 overflow-x-auto">
                {isLoading ? (
                    <div className="text-center py-8 text-muted-foreground">
                        Loading products...
                    </div>
                ) : filteredCategories.length > 0 ? (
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
                                In Stock
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Regular Price
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Discount Price
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Type
                            </th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                        {filteredCategories.map((product, index) => (
                            <tr key={product.id}
                                className="group hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30 transition-all duration-200 ease-in-out">
                                <td className="px-6 py-4 text-center">
                                    <div className="relative">
                                        <Image
                                            src={product.imageUrl || "/place-holder.jpeg"}
                                            alt={product.name}
                                            width={50}
                                            height={50}
                                            className="rounded-lg object-cover shadow-sm ring-1 ring-gray-200 group-hover:shadow-md group-hover:ring-blue-200 transition-all duration-200"
                                        />
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {product.name}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 ${
                                            product.isStock
                                                ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-600/20'
                                                : 'bg-gray-100 text-gray-800 ring-1 ring-gray-600/20'
                                        }`}>
                                      <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                          product.isStock ? 'bg-emerald-400' : 'bg-gray-400'
                                      }`}></div>
                                        {product.isStock ? "In Stock" : "Out of Stock"}
                                    </span>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {product.regularPrice}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {product.discountPrice? product.discountPrice : "N/A"}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {product.isSelling ? "For Sell" : "For Rent"}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-right">
                                    <div className="inline-flex items-center gap-4 justify-end">
                                        {/* Edit icon */}
                                        <svg
                                            className="w-5 h-5 text-blue-600 hover:text-blue-800 cursor-pointer transition-colors duration-200"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            onClick={() => handleEditCategory(product)}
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
                                            onClick={() => handleDeleteClick(product)}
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
                        {searchTerm ? "No products found matching your search." : "No products found."}
                    </div>
                )}
            </div>

            <div className="flex flex-row justify-between items-center mt-5">
                <p className={"text-sm text-gray-700"}>
                    Display {(page * size) - size + 1} to {page * size > totalProducts ? totalProducts : page * size} from {totalProducts} products
                </p>

                <div className="flex items-center gap-1">
                    <button
                        onClick={() => page > 1 && handlePageChange(page - 1)}
                        disabled={page === 1}
                        className="px-2 py-1 rounded border text-sm disabled:opacity-50"
                    >
                        &lt;
                    </button>

                    {Array.from({length: totalPages}, (_, i) => i + 1)
                        .filter(p => {
                            if (totalPages <= 3) return true;
                            if (page === 1) return p <= 3;
                            if (page === totalPages) return p >= totalPages - 2;
                            return Math.abs(p - page) <= 1;
                        })
                        .map(p => (
                            <button
                                key={p}
                                onClick={() => handlePageChange(p)}
                                className={`px-3 py-1 rounded border text-sm ${
                                    p === page ? 'bg-[#097E41] text-white' : 'hover:bg-gray-100'
                                }`}
                            >
                                {p}
                            </button>
                        ))}

                    <button
                        onClick={() => page < totalPages && handlePageChange(page + 1)}
                        disabled={page === totalPages}
                        className="px-2 py-1 rounded border text-sm disabled:opacity-50"
                    >
                        &gt;
                    </button>
                </div>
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
                                    Delete Product
                                </h3>
                            </div>
                        </div>
                        <div className="mb-6">
                            <p className="text-sm text-gray-500">
                                Are you sure you want to delete the product "{productToDelete?.name}"?
                                This action cannot be undone.
                            </p>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={handleCancelDelete}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Products;