"use client";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { BiChevronLeft } from "react-icons/bi";
import CategoryCard from "@/components/CategoryCard";
import { useParams, useRouter } from "next/navigation";

const CategoryPage = React.memo(() => {
    const params = useParams();
    const slug = params.category;
    const router = useRouter();

    const [categoryToFetch, setCategoryToFetch] = useState(null);
    const [subCategories, setSubCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Memoized fetch functions to prevent unnecessary re-renders
    const fetchSubCategories = useCallback(async () => {
        if (!slug) return;

        try {
            const response = await fetch(`/api/subCategories/category/active/${slug}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch subcategories: ${response.status}`);
            }
            const categories = await response.json();
            setSubCategories(categories.data || []);
        } catch (e) {
            console.error("Failed to fetch subcategories", e);
            setError(prev => ({ ...prev, subCategories: e.message }));
            setSubCategories([]);
        }
    }, [slug]);

    const fetchCategory = useCallback(async () => {
        if (!slug) return;

        try {
            const response = await fetch(`/api/category/slug/${slug}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch category: ${response.status}`);
            }
            const category = await response.json();
            setCategoryToFetch(category.data);
        } catch (e) {
            console.error("Failed to fetch category", e);
            setError(prev => ({ ...prev, category: e.message }));
        }
    }, [slug]);

    // Combined fetch function to reduce API calls and improve performance
    const fetchData = useCallback(async () => {
        if (!slug) return;

        try {
            setLoading(true);
            setError(null);

            // Fetch both category and subcategories in parallel
            const [categoryResponse, subCategoriesResponse] = await Promise.all([
                fetch(`/api/category/slug/${slug}`),
                fetch(`/api/subCategories/category/active/${slug}`)
            ]);

            // Handle category response
            if (categoryResponse.ok) {
                const categoryData = await categoryResponse.json();
                setCategoryToFetch(categoryData.data);
            } else {
                throw new Error(`Failed to fetch category: ${categoryResponse.status}`);
            }

            // Handle subcategories response
            if (subCategoriesResponse.ok) {
                const subCategoriesData = await subCategoriesResponse.json();
                setSubCategories(subCategoriesData.data || []);
            } else {
                console.warn(`Failed to fetch subcategories: ${subCategoriesResponse.status}`);
                setSubCategories([]);
            }
        } catch (e) {
            console.error("Failed to fetch data", e);
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [slug]);

    // Navigation handlers
    const handleGoBack = useCallback(() => {
        router.push("/products");
    }, [router]);

    // Memoized title computation
    const { titleStart, titleEnd } = useMemo(() => {
        if (!categoryToFetch?.name) {
            return { titleStart: "Our", titleEnd: "Products" };
        }

        const words = categoryToFetch.name.split(" ");
        return {
            titleStart: words.slice(0, -1).join(" ") || "Our",
            titleEnd: words.slice(-1).join("") || "Products"
        };
    }, [categoryToFetch?.name]);

    useEffect(() => {
        if (slug) {
            fetchData();
        }
    }, [slug, fetchData]);

    // Error boundary component
    const ErrorMessage = ({ message, onRetry }) => (
        <div className="text-center py-10">
            <div className="text-red-500 text-lg mb-4">
                Error: {message}
            </div>
            <button
                onClick={onRetry}
                className="px-4 py-2 bg-[#049047] text-white rounded hover:bg-[#065a34] transition-colors"
            >
                Retry
            </button>
        </div>
    );

    // Loading component
    const LoadingMessage = () => (
        <div className="text-center text-[#049047] text-xl py-10">
            Loading category data...
        </div>
    );

    return (
        <div>
            {/* Hero Section */}
            <div className="bg-[url('/products.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[40px] " +
                    " lg:text-[80px] text-white" +
                    " leading-[50px] md:leading-[70px] lg:leading-[90px]" +
                    " pl-[40px] lg:pl-[80px] pb-[20px] lg:pb-[40px]"}>
                    {titleStart}
                    <span className="text-[#97D66B] ml-5">
                        {titleEnd}
                    </span>
                </div>
            </div>

            {/* Navigation */}
            <div className="mt-[16px] px-[16px]">
                <button
                    className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer hover:text-[#065a34] transition-colors"
                    onClick={handleGoBack}
                    aria-label="Go back to products page"
                >
                    <BiChevronLeft className="w-[18px] h-[22px]" />
                    Go Back
                </button>
            </div>

            {/* Content */}
            <div className="mt-[16px] px-[48px] flex flex-col gap-[32px] mb-15">
                {loading ? (
                    <LoadingMessage />
                ) : error ? (
                    <ErrorMessage message={error} onRetry={fetchData} />
                ) : subCategories.length === 0 ? (
                    <div className="text-center text-gray-500 py-10">
                        No subcategories found for this category.
                    </div>
                ) : (
                    subCategories.map((category) => (
                        <CategoryCard
                            category={category}
                            key={category.id}
                            sub={true}
                        />
                    ))
                )}
            </div>
        </div>
    );
});

CategoryPage.displayName = 'CategoryPage';

export default CategoryPage;