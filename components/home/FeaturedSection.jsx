"use client"
import React from 'react';
import ProductCard from "@/components/ProductCard";

function FeaturedSection() {

    const dummyData = [
        {
            id: 1,
            name: "Agromax Dirty Water Pump",
            regularPrice: 69900,
            shortDescription: "2hp | 2” | 59ft",
            imageUrl: "/solutions/s-1.png", // Add image path if available
        },
        {
            id: 2,
            name: "Agromax Garden Sprayer",
            regularPrice: 35000,
            shortDescription: "1.5hp | 1.5” | 40ft",
            imageUrl: "/solutions/s-1.png",
        },
        {
            id: 3,
            name: "Agromax Submersible Pump",
            regularPrice: 84500,
            shortDescription: "3hp | 2” | 80ft",
            imageUrl: "/solutions/s-1.png",
        },
        {
            id: 4,
            name: "Agromax Booster Pump",
            regularPrice: 59000,
            shortDescription: "1hp | 1” | 30ft",
            imageUrl: "/solutions/s-1.png",
        },
        {
            id: 5,
            name: "Agromax Sewage Pump",
            regularPrice: 72000,
            shortDescription: "2.5hp | 2.5” | 65ft",
            imageUrl: "/solutions/s-1.png",
        },
        {
            id: 6,
            name: "Agromax High Pressure Washer",
            regularPrice: 41500,
            shortDescription: "Electric | Compact | 1600W",
            imageUrl: "/solutions/s-1.png",
        },
        {
            id: 7,
            name: "Agromax Centrifugal Pump",
            regularPrice: 64000,
            shortDescription: "2hp | 2” | 50ft",
            imageUrl: "/solutions/s-1.png",
        },
        {
            id: 8,
            name: "Agromax Mini Jet Pump",
            regularPrice: 28900,
            shortDescription: "0.5hp | 1” | 25ft",
            imageUrl: "/solutions/s-1.png",
        }
    ];

    return (
        <div className={"flex flex-col py-[64px] px-[48px] gap-[42px]"}>
            <div
                className={"uppercase flex justify-center poppins-text font-semibold text-[36px] tracking-wide text-[#606060]"}>
                Featured Pumps
            </div>
            <div className="grid grid-cols-4 gap-[48px]">
                {dummyData.map(item => (
                    <div key={item.id} className="flex justify-center">
                        <ProductCard product={item} />
                    </div>
                ))}
            </div>
            <div
                onClick={() => {}}
                className="w-fit px-[20px] py-[10px] flex justify-center text-[#049047] text-[16px] font-medium roboto-text cursor-pointer bg-white/30 hover:bg-white mx-auto rounded-[6px] border border-[#049047]"
            >
                View More
            </div>
        </div>
    );
}

export default FeaturedSection;