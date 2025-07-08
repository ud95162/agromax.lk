"use client"
import React from 'react';
import Button from "@/components/Button";
import {useRouter} from "next/navigation";

function IndustriesSection() {
    const router = useRouter();
    return (
        <div  className="w-full h-fit bg-[url('/industries.png')] bg-cover bg-center px-10 lg:px-0 lg:pl-[80px] py-[60px]">
            <div className={"uppercase text-white poppins-text font-semibold text-[30px]" +
                " md:text-[56px]" +
                " md:leading-[80px] tracking-wide py-10"}>
                Agromax industries
            </div>
            <div className={"w-full md:max-w-[783px] mt-10"}>
                <p className={"text-white font-medium text-[14px] md:text-[16px] roboto-text" +
                    " leading-[32px]"}>
                    Agromax is a leading water-pumping solution provider with over 20 years of expertized and industrial knowledge leading to the advancement of the company in water-pumping solutions.
                </p>
            </div>
            <div className={"flex justify-center mt-10"}>
                <Button text={"About Us"} onClick={() => router.push("/about-us")}/>
            </div>
        </div>
    );
}

export default IndustriesSection;