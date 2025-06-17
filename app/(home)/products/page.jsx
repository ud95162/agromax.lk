"use client"
import React, { useEffect, useState, useCallback } from 'react';
import { BiChevronLeft } from "react-icons/bi";
import { useRouter } from "next/navigation";
import CategoryCard from "@/components/CategoryCard";
import SpecialPurposeCard from "@/components/SpecialPurposeCard";

const Products = () => {
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch("/api/category");

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setCategories(data.data || []);
        } catch (e) {
            console.error("Failed to fetch categories", e);
            setError(e.message);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleGoBack = useCallback(() => {
        router.push('/');
    }, [router]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    return (
        <div>
            <div className="bg-[url('/products.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[40px] " +
                    " lg:text-[80px] text-white" +
                    " leading-[90px]" +
                    " pl-[40px] lg:pl-[80px] pb-[20px] lg:pb-[40px]"}>
                    Our
                    <span className="text-[#97D66B] ml-5">Products</span>
                </div>
            </div>

            <div className="mt-[16px] px-[16px]">
                <button
                    className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer hover:text-[#065a34] transition-colors"
                    onClick={handleGoBack}
                >
                    <BiChevronLeft className="w-[18px] h-[22px]" />
                    Go Back
                </button>
            </div>

            <div className="mt-[16px] px-[48px] flex flex-col gap-[32px] mb-15">
                {loading ? (
                    <div className="text-center text-[#049047] text-xl py-10">
                        Loading categories...
                    </div>
                ) : error ? (
                    <div className="text-center text-red-500 text-xl py-10">
                        Error: {error}
                        <button
                            onClick={fetchCategories}
                            className="block mx-auto mt-4 px-4 py-2 bg-[#049047] text-white rounded hover:bg-[#065a34] transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                ) : (
                    <>
                        {categories.map(category => (
                            <CategoryCard category={category} key={category.id} />
                        ))}
                        <SpecialPurposeCard />
                    </>
                )}
            </div>
        </div>
    );
};

export default Products;