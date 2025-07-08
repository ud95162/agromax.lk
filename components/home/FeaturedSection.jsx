"use client"
import React, {useEffect, useState} from 'react';
import ProductCard from "@/components/ProductCard";
import {useRouter} from "next/navigation";

function FeaturedSection() {
    const [products, setProducts] = useState([]);
    const router = useRouter();

    useEffect(() => {
        getFeaturedProducts();
    },[]);

    const getFeaturedProducts = async () => {
        try{
            const response = await fetch("/api/products/featured", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            })
            if (response.ok) {
                const products = await response.json();
                console.log(products);
                setProducts(products.products);
            }
        }catch(e){
            console.error("Failed to fetch featured products", e);
        }
    }
    return (
        <div className={"flex flex-col py-[64px] px-[20px] md:px-[48px] gap-[42px]"}>
            <div
                className={"uppercase flex justify-center poppins-text font-semibold text-[25px]" +
                    " md:text-[36px] tracking-wide text-[#606060]"}>
                Featured Pumps
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[48px]">
                {products.map(item => (
                    <div key={item.id} className="flex justify-center">
                        <ProductCard product={item} />
                    </div>
                ))}
            </div>
            <div
                onClick={() => {router.push("/products")}}
                className="w-fit px-[20px] py-[10px] flex justify-center text-[#049047] text-[16px] font-medium roboto-text cursor-pointer bg-white/30 hover:bg-white mx-auto rounded-[6px] border border-[#049047]"
            >
                View More
            </div>
        </div>
    );
}

export default FeaturedSection;