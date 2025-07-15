"use client"

import {useEffect, useState} from "react"
import SpecificationEditor from "@/components/admin/products/SpecificationEditor";
import GalleryUpload from "@/components/admin/products/GalleryUpload";
import {ImageUpload} from "@/components/admin/ImageUpload";
import {useRouter} from "next/navigation";
import {toast} from "react-hot-toast"; // Add this import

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
        warranty: "",
        code:"",
        sku:"",
    })
    const [categories, setCategories] = useState([])
    const [subcategories, setSubcategories] = useState([])
    const [selectedCategoryId, setSelectedCategoryId] = useState("")
    const [galleryImages, setGalleryImages] = useState([])
    const [loading, setLoading] = useState(false)
    const router = useRouter();

    useEffect(() => {
        if (product) {
            console.log("product : ", product);
            console.log("product specification : ", product.specification);
            setFormData({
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
                warranty: product.warranty || "",
                code: product.code || "",
                sku: product.sku || "",
            })
            console.log("form data when edit product : ", formData)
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
                stock: 0,
                imageUrl: "",
                isFeatured: false,
                isStock: true,
                isSelling: true,
                specification: "",
                galleryImages: galleryImages,
                warranty: "",
                code: "",
                sku: "",
            })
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
            toast.error("Failed to load categories. Please refresh the page.")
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
            toast.error("Failed to load subcategories for selected category")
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
            toast.error("Failed to load product gallery images")
        }
    }

    const validateForm = () => {
        if (!formData.name.trim()) {
            toast.error("Product name is required")
            return false
        }
        if (!selectedCategoryId) {
            toast.error("Please select a category")
            return false
        }
        if (!formData.subCategoryId) {
            toast.error("Please select a subcategory")
            return false
        }
        if (!formData.regularPrice || parseFloat(formData.regularPrice) <= 0) {
            toast.error("Please enter a valid regular price")
            return false
        }
        if (formData.discountPrice && parseFloat(formData.discountPrice) >= parseFloat(formData.regularPrice)) {
            toast.error("Discount price must be less than regular price")
            return false
        }
        if (!formData.imageUrl) {
            toast.error("Please upload a main product image")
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
                const responseData = await response.json()
                toast.success(
                    product
                        ? `Product "${formData.name}" updated successfully!`
                        : `Product "${formData.name}" created successfully!`
                )

                // Add a small delay to show the success message before navigation
                setTimeout(() => {
                    router.push("/admin/products")
                }, 1000)
            } else {
                const errorData = await response.json();
                toast.error(`${errorData.message || "Upload failed"}. ${errorData.error || ""}`);
                console.error("Error saving product:", errorData)

                // Handle specific error cases
                if (response.status === 401) {
                    toast.error("Session expired. Please login again.")
                }
                if (response.status === 403) {
                    toast.error("You don't have permission to perform this action")
                }
                if (response.status === 409) {
                    toast.error("A product with this name already exists")
                }
            }
        } catch (error) {
            console.error("Error saving product:", error)

            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                toast.error("Network error. Please check your connection and try again.")
            } else {
                toast.error(`Failed to ${product ? 'update' : 'create'} product. Please try again.`)
            }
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

    return (
        <div className="p-6">
            <button
                onClick={() => {router.push("/admin/products")}}
                className="adminButtonCancel"
            >
                ← Back to Products
            </button>
            {/* Header */}
            <div className="mb-6 flex flex-row justify-between">
                <div>
                    <h2 className="text-3xl font-bold">
                        {product ? "Edit Product" : "Add Product"}
                    </h2>
                    <p className="text-muted-foreground">
                        {product ? "Update product information" : "Create a new product"}
                    </p>
                </div>
                <div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="adminButton"
                        onClick={handleSubmit}
                    >
                        {loading ? "Saving..." : product ? "Update" : "Create"}
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="bg-white p-10 rounded-xl">
                <div className="space-y-6">
                    <div className="flex flex-row gap-4">
                        {/*left*/}
                        <div className="flex flex-col w-full gap-6">
                            <div className="space-y-2">
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                    Product Name *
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
                                <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                                    Category *
                                </label>
                                <select
                                    required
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
                                    Subcategory *
                                </label>
                                <select
                                    required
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
                            {/*<div className="space-y-2">*/}
                            {/*    <label htmlFor="shortDescription" className="block text-sm font-medium text-gray-700">*/}
                            {/*        Short Description*/}
                            {/*    </label>*/}
                            {/*    <textarea*/}
                            {/*        id="shortDescription"*/}
                            {/*        placeholder={"1”x1” | 0.5HP | 108Ft"}*/}
                            {/*        value={formData.shortDescription}*/}
                            {/*        onChange={(e) => setFormData({...formData, shortDescription: e.target.value})}*/}
                            {/*        rows={2}*/}
                            {/*        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"*/}
                            {/*    />*/}
                            {/*</div>*/}
                            <div className="space-y-2">
                                <label htmlFor="warranty" className="block text-sm font-medium text-gray-700">
                                    Warranty
                                </label>
                                <input
                                    id="warranty"
                                    type="text"
                                    value={formData.warranty}
                                    onChange={(e) => setFormData({...formData, warranty: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                                    Product Code *
                                </label>
                                <input
                                    id="code"
                                    type="text"
                                    value={formData.code}
                                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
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

                        </div>

                        {/*right*/}
                        <div className="flex flex-col w-full gap-6">
                            <div className="space-y-2">
                                <label htmlFor="regularPrice" className="block text-sm font-medium text-gray-700">
                                    Regular Price *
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
                            {/*<div className="space-y-2">*/}
                            {/*    <label htmlFor="description" className="block text-sm font-medium text-gray-700">*/}
                            {/*        Description*/}
                            {/*    </label>*/}
                            {/*    <textarea*/}
                            {/*        id="description"*/}
                            {/*        value={formData.description}*/}
                            {/*        onChange={(e) => setFormData({...formData, description: e.target.value})}*/}
                            {/*        rows={3}*/}
                            {/*        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"*/}
                            {/*    />*/}
                            {/*</div>*/}
                            <div className="space-y-2">
                                <label htmlFor="sku" className="block text-sm font-medium text-gray-700">
                                    SKU
                                </label>
                                <input
                                    id="sku"
                                    type="text"
                                    value={formData.sku}
                                    onChange={(e) => setFormData({...formData, sku: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                        </div>
                    </div>
                    <div className="flex flex-row gap-4 mt-15">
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
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Specifications
                        </label>
                        <SpecificationEditor
                            specifications={formData.specification}
                            onChange={(specs) => setFormData({...formData, specification: specs})}
                        />
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="flex justify-start gap-3 mt-6">
                <button
                    type="button"
                    onClick={() => router.push("/admin/products")}
                    className="adminButtonCancel"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="adminButton"
                    onClick={handleSubmit}
                >
                    {loading ? "Saving..." : product ? "Update" : "Create"}
                </button>
            </div>
        </div>
    )
}

export default ProductDialog;