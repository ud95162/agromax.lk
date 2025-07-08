"use client"
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import ProductCard from "@/components/ProductCard";
import { useRouter } from "next/navigation";

const CategoryCard = React.memo(({ category, sub = false }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [maxVisible, setMaxVisible] = useState(4);
    const router = useRouter();

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            const endpoint = sub
                ? `/api/products/subCategoryId/${category.id}`
                : `/api/products/categoryId/${category.id}`;

            const response = await fetch(endpoint);
            if (response.ok) {
                const products = await response.json();
                setProducts(products.data || []);
            }
        } catch (e) {
            console.error("Failed to fetch products", e);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, [category.id, sub]);

    const handleResize = useCallback(() => {
        const width = window.innerWidth;

        if (width < 640) {
            setMaxVisible(2);
        }  else if (width < 1025) {
            setMaxVisible(3); // lg
        } else {
            setMaxVisible(4); // xl and above
        }
    }, []);

    const handleViewMore = useCallback(() => {
        router.push(`/${category.slug}`);
    }, [router, category.slug]);

    useEffect(() => {
        fetchProducts();

        if (!sub) {
            handleResize();
            window.addEventListener("resize", handleResize);
            return () => window.removeEventListener("resize", handleResize);
        }
    }, [fetchProducts, handleResize, sub]);

    const visibleProducts = useMemo(() => {
        return sub ? products : products.slice(0, maxVisible);
    }, [products, maxVisible, sub]);

    const showViewMore = !sub && products.length > maxVisible;

    if (loading && products.length > 0) {
        return (
            <div className="flex flex-col gap-[42px]">
                <div className="poppins-text font-semibold text-[24px] md:text-[30px] lg:text-[36px] text-[#606060] uppercase text-center">
                    {category.name}
                </div>
                <div className="text-center text-[#049047] py-10">Loading products...</div>
            </div>
        );
    }

    return (
        <>
            {products.length === 0 ? (
                <></>
            ) : (
                <div className="flex flex-col gap-[42px] mb-10">
                    <div className="poppins-text font-semibold text-[24px] md:text-[30px] lg:text-[36px] text-[#606060] uppercase text-center">
                        {category.name}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3  xl:grid-cols-4 gap-[48px]">
                        {visibleProducts.map((product) => (
                            <div key={product.id} className="flex justify-center">
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>

                    {showViewMore && (
                        <button
                            onClick={handleViewMore}
                            className="w-fit px-[20px] py-[10px] flex justify-center items-center text-[#049047] text-[16px] font-medium roboto-text cursor-pointer bg-white/30 hover:bg-white transition-colors duration-200 self-end rounded-[6px] border border-[#049047] mt-1"
                        >
                            View More
                        </button>
                    )}
                </div>
            )}
        </>
    );

});

CategoryCard.displayName = 'CategoryCard';

export default CategoryCard;
