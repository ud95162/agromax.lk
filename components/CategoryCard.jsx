"use client"
import React, {useEffect, useState} from 'react';
import ProductCard from "@/components/ProductCard";
import {useRouter} from "next/navigation";

function CategoryCard({category, sub = false}) {
    const [products, setProducts] = useState([]);
    const [maxVisible, setMaxVisible] = useState(4);
    const router = useRouter();

    useEffect(() => {
        if (!sub) {
            fetchProducts();
            handleResize(); // check size on mount

            window.addEventListener("resize", handleResize); // update on screen resize
            return () => window.removeEventListener("resize", handleResize);
        }
        if (sub) {
            fetchSubCategoryProducts();
        }

    }, []);

    const fetchProducts = async () => {
        try {
            const response = await fetch(`/api/products/categoryId/${category.id}`, {})
            if (response.ok) {
                const products = await response.json();
                setProducts(products.data);
            }
        } catch (e) {
            console.error("Failed to fetch category", e);
            setProducts([]);
        }
    }

    const fetchSubCategoryProducts = async () => {
        try {
            const response = await fetch(`/api/products/subCategoryId/${category.id}`, {})
            if (response.ok) {
                const products = await response.json();
                setProducts(products.data);
            }
        } catch (e) {
            console.error("Failed to fetch category", e);
            setProducts([]);
        }
    }

    const handleResize = () => {
        const width = window.innerWidth;

        if (width < 640) {
            setMaxVisible(2); // sm
        } else if (width < 768) {
            setMaxVisible(4); // md
        } else if (width < 1024) {
            setMaxVisible(4); // lg
        } else {
            setMaxVisible(4); // xl and above
        }
    };

    let visibleProducts;
    if (sub) {
        visibleProducts = products;
    } else {
        visibleProducts = products.slice(0, maxVisible);
    }

    return (
        <div className="flex flex-col gap-[42px]">
            <div
                className="poppins-text font-semibold text-[36px] text-[#606060] uppercase text-center">
                {category.name}
            </div>
            <div
                className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-[48px]">
                {visibleProducts.map((product) => (
                    <div key={product.id} className="flex justify-center">
                        <ProductCard product={product}/>
                    </div>
                ))}
            </div>

            {!sub && products.length > maxVisible && (
                <div
                    onClick={() => router.push(`/${category.slug}`)}
                    className="w-fit px-[20px] py-[10px] flex justify-center items-center text-[#049047] text-[16px] font-medium roboto-text cursor-pointer bg-white/30 hover:bg-white transition-colors duration-200 self-end rounded-[6px] border border-[#049047] mt-1"
                >
                    View More
                </div>
            )}


        </div>
    )
}

export default CategoryCard;