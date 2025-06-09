"use client"

import {useEffect, useState} from "react"
import SpecificationEditor from "@/components/admin/products/SpecificationEditor";
import GalleryUpload from "@/components/admin/products/GalleryUpload";
import {ImageUpload} from "@/components/admin/ImageUpload";
import {useRouter} from "next/navigation";

function ProductDialog({product, category, subCategory}) {
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        shortDescription: "",
        subCategoryId: "",
        regularPrice: "",
        discountPrice: "",
        stock: "",
        imageUrl: "",
        isFeatured: false,
        isStock: true,
        isSelling: true,
        specification: "",
    })
    const [categories, setCategories] = useState([])
    const [subcategories, setSubcategories] = useState([])
    const [selectedCategoryId, setSelectedCategoryId] = useState("")
    const [galleryImages, setGalleryImages] = useState([])
    const [loading, setLoading] = useState(false)
    const [isDataLoaded, setIsDataLoaded] = useState(false) // Add this state
    const router = useRouter();

    useEffect(() => {
        if (product) {
            console.log("product : ", product);
            console.log("product specification : ", product.specification);

            const newFormData = {
                name: product.name || "",
                description: product.description || "",
                shortDescription: product.shortDescription || "",
                subCategoryId: product.subCategoryId || "",
                regularPrice: product.regularPrice?.toString() || "",
                discountPrice: product.discountPrice?.toString() || "",
                stock: product.stock?.toString() || "",
                imageUrl: product.imageUrl || "",
                isFeatured: product.isFeatured || false,
                isStock: product.isStock || true,
                isSelling: product.isSelling || true,
                specification: product.specification || "",
            }

            setFormData(newFormData)
            setIsDataLoaded(true) // Set data as loaded
            console.log("form data when edit product : ", newFormData)

            // Fetch gallery images for existing product
            if (product.id) {
                fetchGalleryImages(product.id)
            }
        } else {
            setFormData({
                name: "",
                description: "",
                shortDescription: "",
                subCategoryId: "",
                regularPrice: "",
                discountPrice: "",
                stock: "",
                imageUrl: "",
                isFeatured: false,
                isStock: true,
                isSelling: true,
                specification: "",
                galleryImages: galleryImages,
            })
            setIsDataLoaded(true) // Set data as loaded for new product
        }
    }, [product])

    // Handle category prop - set selected category and fetch its subcategories
    useEffect(() => {
        if (category) {
            setSelectedCategoryId(category.id.toString())
            fetchSubcategories(category.id)
        }
    }, [category])

    // Handle subCategory prop - set it in subcategories list if not already there
    useEffect(() => {
        if (subCategory && subcategories.length > 0) {
            // Check if the subCategory is already in the list
            const existsInList = subcategories.some(sub => sub.id === subCategory.id)
            if (!existsInList) {
                setSubcategories(prev => [...prev, subCategory])
            }
        }
    }, [subCategory, subcategories])

    useEffect(() => {
        fetchCategories()
    }, [])

    const fetchCategories = async () => {
        try {
            const response = await fetch("/api/category")
            const json = await response.json()
            const data = json.data;
            setCategories(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error("Error fetching categories:", error)
        }
    }

    const fetchSubcategories = async (categoryId) => {
        try {
            const response = await fetch(`/api/category/${categoryId}/subCategories`)
            const json = await response.json()
            const data = json.data;
            setSubcategories(data)
        } catch (error) {
            console.error("Error fetching subcategories:", error)
        }
    }

    const fetchGalleryImages = async (productId) => {
        try {
            const response = await fetch(`/api/products/${productId}/gallery`)
            const json = await response.json()
            const data = json.data;
            setGalleryImages(data.map((item) => item.imageUrl))
        } catch (error) {
            console.error("Error fetching gallery images:", error)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        const authToken = localStorage.getItem("adminToken")
        try {
            const url = product ? `/api/products/${product.id}` : "/api/products"
            const method = product ? "PUT" : "POST"

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
                body: JSON.stringify({
                    ...formData,
                    regularPrice: Number.parseFloat(formData.regularPrice),
                    discountPrice: formData.discountPrice ? Number.parseFloat(formData.discountPrice) : null,
                    stock: Number.parseInt(formData.stock),
                    galleryImages: galleryImages, // Include gallery images in the request
                }),
            })

            if (response.ok) {
                router.push("/admin/products")
            } else {
                const errorData = await response.json()
                console.error("Error saving product:", errorData)
                alert(errorData.message || "Failed to save product")
            }
        } catch (error) {
            console.error("Error saving product:", error)
            alert("Failed to save product")
        } finally {
            setLoading(false)
        }
    }

    const handleCategoryChange = (categoryId) => {
        setSelectedCategoryId(categoryId)
        setFormData({...formData, subCategoryId: ""})
        if (categoryId) {
            fetchSubcategories(categoryId)
        } else {
            setSubcategories([])
        }
    }

    if (!open) return null

    // Don't render the SpecificationEditor until data is loaded
    if (!isDataLoaded) {
        return <div>Loading...</div>
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                    {product ? "Edit Product" : "Add Product"}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                    {product ? "Update product information" : "Create a new product"}
                </p>
            </div>

            {/* Content */}
            <div className="bg-white p-10 rounded-xl">
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                Product Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="regularPrice" className="block text-sm font-medium text-gray-700">
                                Regular Price
                            </label>
                            <input
                                id="regularPrice"
                                type="number"
                                step="0.01"
                                value={formData.regularPrice}
                                onChange={(e) => setFormData({...formData, regularPrice: e.target.value})}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="discountPrice" className="block text-sm font-medium text-gray-700">
                                Discount Price
                            </label>
                            <input
                                id="discountPrice"
                                type="number"
                                step="0.01"
                                value={formData.discountPrice}
                                onChange={(e) => setFormData({...formData, discountPrice: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="stock" className="block text-sm font-medium text-gray-700">
                                Stock Quantity
                            </label>
                            <input
                                id="stock"
                                type="number"
                                value={formData.stock}
                                onChange={(e) => setFormData({...formData, stock: e.target.value})}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                                Category
                            </label>
                            <select
                                id="category"
                                value={selectedCategoryId}
                                onChange={(e) => handleCategoryChange(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                            >
                                <option value="">Select category</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id.toString()}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="subcategory" className="block text-sm font-medium text-gray-700">
                                Subcategory
                            </label>
                            <select
                                id="subcategory"
                                value={formData.subCategoryId}
                                onChange={(e) => setFormData({...formData, subCategoryId: e.target.value})}
                                disabled={subcategories.length === 0}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                            >
                                <option value="">Select subcategory</option>
                                {subcategories.map((subcategory) => (
                                    <option key={subcategory.id} value={subcategory.id.toString()}>
                                        {subcategory.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="shortDescription" className="block text-sm font-medium text-gray-700">
                            Short Description
                        </label>
                        <textarea
                            id="shortDescription"
                            value={formData.shortDescription}
                            onChange={(e) => setFormData({...formData, shortDescription: e.target.value})}
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                            Description
                        </label>
                        <textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center space-x-2">
                            <input
                                id="isFeatured"
                                type="checkbox"
                                checked={formData.isFeatured}
                                onChange={(e) => setFormData({...formData, isFeatured: e.target.checked})}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <label htmlFor="isFeatured" className="text-sm font-medium text-gray-700">
                                Featured Product
                            </label>
                        </div>

                        <div className="flex items-center space-x-2">
                            <input
                                id="isStock"
                                type="checkbox"
                                checked={formData.isStock}
                                onChange={(e) => setFormData({...formData, isStock: e.target.checked})}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <label htmlFor="isStock" className="text-sm font-medium text-gray-700">
                                In Stock
                            </label>
                        </div>

                        <div className="flex items-center space-x-2">
                            <input
                                id="isSelling"
                                type="checkbox"
                                checked={formData.isSelling}
                                onChange={(e) => setFormData({...formData, isSelling: e.target.checked})}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <label htmlFor="isSelling" className="text-sm font-medium text-gray-700">
                                Available for Sale
                            </label>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Main Product Image
                        </label>
                        <ImageUpload
                            value={formData.imageUrl}
                            onChange={(url) => setFormData({...formData, imageUrl: url})}
                            isProduct={true}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Feature Images (Gallery)
                        </label>
                        <GalleryUpload images={galleryImages} onChange={setGalleryImages}/>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Specifications
                        </label>
                        <SpecificationEditor
                            key={`spec-${product?.id || 'new'}-${formData.specification}`} // Add key to force re-render
                            specifications={formData.specification}
                            onChange={(specs) => setFormData({...formData, specification: specs})}
                        />
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button
                    type="button"
                    onClick={() => router.push("/admin/products")}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    onClick={handleSubmit}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {loading ? "Saving..." : product ? "Update" : "Create"}
                </button>
            </div>
        </div>
    )
}

export default ProductDialog;