"use client"
import React from 'react';
import Image from "next/image";

function FeaturedSection() {

    const dummyData = [
        {
            id: 1,
            name: "Agromax Dirty Water Pump",
            price: 69900,
            description: "2hp | 2” | 59ft",
            image: "/solutions/s-1.png", // Add image path if available
        },
        {
            id: 2,
            name: "Agromax Garden Sprayer",
            price: 35000,
            description: "1.5hp | 1.5” | 40ft",
            image: "/solutions/s-1.png",
        },
        {
            id: 3,
            name: "Agromax Submersible Pump",
            price: 84500,
            description: "3hp | 2” | 80ft",
            image: "/solutions/s-1.png",
        },
        {
            id: 4,
            name: "Agromax Booster Pump",
            price: 59000,
            description: "1hp | 1” | 30ft",
            image: "/solutions/s-1.png",
        },
        {
            id: 5,
            name: "Agromax Sewage Pump",
            price: 72000,
            description: "2.5hp | 2.5” | 65ft",
            image: "/solutions/s-1.png",
        },
        {
            id: 6,
            name: "Agromax High Pressure Washer",
            price: 41500,
            description: "Electric | Compact | 1600W",
            image: "/solutions/s-1.png",
        },
        {
            id: 7,
            name: "Agromax Centrifugal Pump",
            price: 64000,
            description: "2hp | 2” | 50ft",
            image: "/solutions/s-1.png",
        },
        {
            id: 8,
            name: "Agromax Mini Jet Pump",
            price: 28900,
            description: "0.5hp | 1” | 25ft",
            image: "/solutions/s-1.png",
        }
    ];


    const ProductCard = ({product}) => {
        return (
            <div className={"w-[300px] h-[320px] bg-white rounded-[10px] p-[18px] flex flex-col justify-between"}>
                <div className={"flex flex-col"}>
                    <div className={"poppins-text font-semibold text-[18px] tracking-wide"}>
                        {product.name}
                    </div>
                    <div className={"poppins-text text-[12px] tracking-wider mt-2"}>
                        {product.description}
                    </div>
                    <div className={"flex justify-center mt-2"}>
                        <Image
                            src={product.image}
                            alt={product.name}
                            width={150}
                            height={150}
                        />
                    </div>
                </div>
                <div className={"flex flex-row justify-between bottom-0 px-1"}>
                    <div className={"poppins-text font-semibold text-[14px] tracking-widest mt-2"}>
                        Rs.{product.price.toLocaleString()}
                    </div>
                    <div
                        onClick={() => {}}
                        className={"flex justify-center roboto-text font-medium text-[12px] bg-[#097E41] text-white px-[20px] py-[8px] rounded-[6px] cursor-pointer"}
                    >
                        Buy Now
                    </div>
                </div>
            </div>

        )
    }

    return (
        <div className={"flex flex-col py-[64px] px-[48px] gap-[42px]"}>
            <div
                className={"uppercase flex justify-center poppins-text font-semibold text-[36px] tracking-wide text-[#606060]"}>
                Featured Pumps
            </div>
            <div className="grid grid-cols-5 gap-[48px]">
                {dummyData.map(item => (
                    <div key={item.id} className="flex justify-center">
                        <ProductCard product={item} />
                    </div>
                ))}
            </div>
            <div
                onClick={() => {}}
                className="w-fit px-[20px] py-[10px] flex justify-center text-[#049047] text-[16px] font-medium roboto-text cursor-pointer bg-white/30 mx-auto rounded-[6px] border border-[#049047]"
            >
                View More
            </div>
        </div>
    );
}

export default FeaturedSection;