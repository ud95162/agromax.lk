"use client";
import React, {useEffect, useState} from "react";
import {BiChevronLeft} from "react-icons/bi";
import CategoryCard from "@/components/CategoryCard";
import {useParams, useRouter} from "next/navigation";

function CategoryPage() {
    const params = useParams(); // ✅ use useParams() in client components
    const slug = params.category;

    const router = useRouter();
    const [categoryToFetch, setCategoryToFetch] = useState(null);
    const [subCategories, setSubCategories] = useState([]);

    useEffect(() => {
        if (slug) {
            fetchSubCategories();
            fetchCategory();
        }
    }, [slug]);

    const fetchSubCategories = async () => {
        try {
            const response = await fetch(`/api/subCategories/category/${slug}`);
            if (response.ok) {
                const categories = await response.json();
                setSubCategories(categories.data);
            }
        } catch (e) {
            console.error("Failed to fetch subcategories", e);
            setSubCategories([]);
        }
    };

    const fetchCategory = async () => {
        try {
            const response = await fetch(`/api/category/slug/${slug}`);
            if (response.ok) {
                const category = await response.json();
                setCategoryToFetch(category.data);
            }
        } catch (e) {
            console.error("Failed to fetch category", e);
        }
    };

    return (
        <div>
            <div className="bg-[url('/products.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className="poppins-text font-bold text-[80px] text-white leading-[90px] pl-[80px] pb-[40px]">
                    {categoryToFetch?.name
                        ?.split(" ")
                        .slice(0, -1)
                        .join(" ") || "Our"}
                    <span className="text-[#97D66B] ml-5">
            {categoryToFetch?.name?.split(" ").slice(-1) || "Products"}
          </span>
                </div>
            </div>

            <div className="mt-[16px] px-[16px]">
                <div
                    className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer"
                    onClick={() => router.push("/products")}
                >
                    <BiChevronLeft className="w-[18px] h-[22px]"/>
                    Go Back
                </div>
            </div>

            <div className="mt-[16px] px-[48px] flex flex-col gap-[32px] mb-15">
                {subCategories?.map((category) => (
                    <CategoryCard category={category} key={category.id} sub={true}/>
                ))}
            </div>
        </div>
    );
}

export default CategoryPage;
