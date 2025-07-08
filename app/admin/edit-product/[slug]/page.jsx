"use client";

import React, {use, useEffect, useState} from 'react';
import CategoryDialog from "@/components/admin/categories/CategoryDialog";
import ProductDialog from "@/components/admin/products/ProductDialog";

function EditProduct({ params }) {
    const { slug } = use(params);
    const [product, setProduct] = useState(null);
    const [category, setCategory] = useState(null);
    const [subCategory, setSubCategory] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`/api/products/slug/${slug}`);
                if (!response.ok) throw new Error("Failed to fetch");

                const data = await response.json();
                setProduct(data.product);
            } catch (error) {
                console.error("Error fetching product:", error);
            }
        };

        fetchProduct();
    }, [slug]);

    // Fetch subcategory and category after product is loaded
    useEffect(() => {
        if (product && product.subCategoryId) {
            fetchSubCategory();
        }
    }, [product]);

    useEffect(() => {
        if (subCategory && subCategory.categoryId) {
            fetchCategory();
        }
    }, [subCategory]);

    const fetchCategory = async () => {
        try {
            const response = await fetch(`/api/category/${subCategory.categoryId}`);
            if (!response.ok) throw new Error("Failed to fetch");
            const json = await response.json();
            const data = json.data;
            setCategory(data);
        } catch (error) {
            console.error("Error fetching category:", error);
        }
    }

    const fetchSubCategory = async () => {
        try {
            const response = await fetch(`/api/subCategories/${product.subCategoryId}`);
            if (!response.ok) throw new Error("Failed to fetch");
            const json = await response.json();
            const data = json.data;
            setSubCategory(data);
        } catch (error) {
            console.error("Error fetching sub category:", error);
        }
    }

    return (
        <div>
            <ProductDialog product={product} category={category} subCategory={subCategory} />
        </div>
    );
}

export default EditProduct;