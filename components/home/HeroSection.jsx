"use client"
import React, { useEffect, useState } from 'react';
import Button from "@/components/Button";
import {useRouter} from "next/navigation";

function HeroSection() {
    // const slideShowImages = ["/slide-show-1.png", "/slide-show-2.png",  "/slide-show-3.png"];
    const slideShowImages = ["/banner1.png", "/banner2.png",  "/banner3.png", "/banner4.png","/banner5.png","/banner6.png"];
    const slideShowTitle = ["Agromax Agricultural Pumps.", "Agromax Centrifugal Pumps",  "Agromax Submersible Pumps", "Agromax Smart Solar Pumps","",""];
    const slideShowContents = ["Optimizing Agriculture with High-Performance Irrigation","Empowering Your Home & Farm with Reliable Water Solutions","Precision Pumping for Industrial & Deep Well Applications", "Harnessing the Sun for Sustainable Water Access","",""];
    const [currentIndex, setCurrentIndex] = useState(0);
    const router = useRouter();

    // Change image every 3 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prevIndex) =>
                prevIndex === slideShowImages.length - 1 ? 0 : prevIndex + 1
            );
        }, 3000);

        return () => clearInterval(interval); // cleanup on unmount
    }, []);

    return (
        <div className="relative w-full h-screen">
            {/* Slideshow Image */}
            <img
                src={slideShowImages[currentIndex]}
                alt="Slideshow"
                className="w-full h-full brightness-75 object-cover transition-opacity duration-1000"
            />

            {/* Overlay Text */}
            <div className="absolute items-start justify-start flex flex-col px-16 gap-10 bottom-4 pb-16">
                <h1 className="poppins-text font-bold leading-[35px] md:leading-[90px] text-[20px] md:text-[60px] text-[#ffffff] pt-16 text-left flex flex-col">
                    {slideShowContents[currentIndex]}
                    <span className="text-[#97D66B] text-[15px] md:text-[40px]"> {slideShowTitle[currentIndex]}</span>
                    {/*The Trusted <span className="text-[#97D66B]">Water-Pumping</span> Solutions*/}
                </h1>
                <Button text={"Explore"} onClick={() => router.push("/products")}/>
            </div>
        </div>
    );
}

export default HeroSection;