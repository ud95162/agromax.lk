"use client";
import React from "react";
import {BiChevronLeft} from "react-icons/bi";
import {useRouter} from "next/navigation";
import SpecialPurposeCardSmall from "@/components/SpecialPurposeCardSmall";

function SpecialPurposePage() {
    const router = useRouter();

    const pumps = [
        {
            name: "Booster System",
            image: "/special-purpose/Booster System.jpg",
            path: "/special-purpose-pumps/booster-system"
        },
        {
            name: "Vertical Multistage Centrifugal Pumps",
            image: "/special-purpose/Vertical Multistage Centrifugal Pumps.jpeg",
            path: "/special-purpose-pumps/vertical-multistage-centrifugal-pumps"
        },
        {
            name: "Diaphragm Pumps",
            image: "/special-purpose/Diaphragm Pump.jpg",
            path: "/special-purpose-pumps/diaphragm-pumps"
        },
        {
            name: "Vertical Pipeline Pump",
            image: "/special-purpose/-Pipeline-Pump03-mp4.tif",
            path: "/special-purpose-pumps/vertical-pipeline-pump",
        },
        {
            name: "Stainless Steel Submersible Pump ( 316 )",
            image: "/special-purpose/Stainless Steel Submersible Pump 316.jpg",
            path: "/special-purpose-pumps/stainless-steel-submersible-pump",
        },
        {
            name: "Submersible Sludge Pump",
            image: "/special-purpose/Submersible Sludge Pump.tif",
            path: "/special-purpose-pumps/submersible-sludge-pump",
        },
        {
            name: "Submersible Slurry Pump",
            image: "/special-purpose/Submersible Slurry Pump.jpg",
            path: "/special-purpose-pumps/submersible-slurry-pump",
        },
        {
            name: "End Suction Centrifugal Pump",
            image: "/special-purpose/End Suction Centrifugal Pump.tif",
            path: "/special-purpose-pumps/end-suction-centrifugal-pump",
        },
        {
            name: "Hot Oil Pump",
            image: "/special-purpose/Hot Oil Pump.jpg",
            path: "/special-purpose-pumps/hot-oil-pump",
        },
        {
            name: "Multistage Centrifugal Pump",
            image: "/special-purpose/Multistage Centrifugal Pump.jpg",
            path: "/special-purpose-pumps/multistage-centrifugal-pump",
        },
        {
            name: "End Suction Centrifugal Monoblock Pump",
            image: "/special-purpose/Centrifugal Monoblock Pump.tif",
            path: "/special-purpose-pumps/end-suction-centrifugal-monoblock-pump",
        },
        {
            name: "Chemical Pumps",
            image: "/special-purpose/Chemical pumps.jpg",
            path: "/special-purpose-pumps/chemical-pumps",
        },
        {
            name: "Gear Pump",
            image: "/special-purpose/GEAR PUMP.jpg",
            path: "/special-purpose-pumps/gear-pump",
        }
    ]

    return (
        <div>
            <div className="bg-[url('/products.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[40px] " +
                    " lg:text-[80px] text-white" +
                    " leading-[50px] md:leading-[70px] lg:leading-[90px]" +
                    " pl-[40px] lg:pl-[80px] pb-[20px] lg:pb-[40px]"}>
                    Special Purpose
                    <span className="text-[#97D66B] ml-5"> Pumps </span>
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

            <div className="mt-[32px] px-[48px] flex flex-col gap-[32px] mb-15">
                <div
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[48px]">
                    {pumps.map((product) => (
                        <div key={product.name} className="flex justify-center">
                            <SpecialPurposeCardSmall product={product}/>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default SpecialPurposePage;
