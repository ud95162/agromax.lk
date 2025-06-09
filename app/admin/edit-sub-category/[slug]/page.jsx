"use client"
import React, {use, useEffect, useState} from 'react';
import SubCategoryDialog from "@/components/admin/categories/SubCategoryDialog";

function Page({params}) {
    const {slug} = use(params);
    const [category, setCategory] = useState(null);

    useEffect(() => {
        const fetchCategory = async () => {
            try {
                const response = await fetch(`/api/subCategories/slug/${slug}`);
                if (!response.ok) throw new Error("Failed to fetch");

                const data = await response.json();
                setCategory(data.data);
            } catch (error) {
                console.error("Error fetching category:", error);
            }
        };

        fetchCategory();
    }, [slug]);

    return (
        <div>
            <SubCategoryDialog category={category}/>
        </div>
    );
}

export default Page;