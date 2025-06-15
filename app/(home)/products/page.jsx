"use client"
import React, {useEffect, useState} from 'react';
import {BiChevronLeft} from "react-icons/bi";
import {useRouter} from "next/navigation";
import CategoryCard from "@/components/CategoryCard";
import SpecialPurposeCard from "@/components/SpecialPurposeCard";

function Products() {
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true); // 👈 Add loading state

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await fetch("/api/category");
            if (response.ok) {
                const categories = await response.json();
                setCategories(categories.data);
            }
        } catch (e) {
            console.error("Failed to fetch categories", e);
            setCategories([]);
        } finally {
            setLoading(false); // 👈 Set loading to false once done
        }
    };

    return (
        <div>
            <div className="bg-[url('/products.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className="poppins-text font-bold text-[80px] text-white leading-[90px] pl-[80px] pb-[40px]">
                    Our
                    <span className="text-[#97D66B] ml-5">Products</span>
                </div>
            </div>

            <div className="mt-[16px] px-[16px]">
                <div
                    className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer"
                    onClick={() => router.push('/')}
                >
                    <BiChevronLeft className="w-[18px] h-[22px]" />
                    Go Back
                </div>
            </div>

            <div className="mt-[16px] px-[48px] flex flex-col gap-[32px] mb-15">
                {loading ? (
                    <div className="text-center text-[#049047] text-xl py-10">Loading categories...</div>
                ) : (
                    categories?.map(category => (
                        <CategoryCard category={category} key={category.id}/>
                    ))
                )}

                <SpecialPurposeCard/>
            </div>
        </div>
    );
}

export default Products;
