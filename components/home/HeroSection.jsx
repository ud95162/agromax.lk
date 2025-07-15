"use client"
import React, { useEffect, useState } from 'react';
import Button from "@/components/Button";
import {useRouter} from "next/navigation";

function HeroSection() {
    // const slideShowImages = ["/slide-show-1.png", "/slide-show-2.png",  "/slide-show-3.png"];
    const slideShowImages = ["/slide-show-4.jpg", "/slide-show-5.jpg",  "/slide-show-6.jpg", "/slide-show-7.jpg"];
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
                className="w-full h-full object-cover transition-opacity duration-1000"
            />

            {/* Overlay Text */}
            <div className="absolute items-start justify-start flex flex-col px-16 gap-10 bottom-4 pb-16">
                <h1 className="poppins-text font-bold leading-[35px] md:leading-[90px] text-[25px] md:text-[80px] text-[#EEEEEE] pt-16 text-left flex flex-col">
                    The Trusted <span className="text-[#97D66B]">Water-Pumping</span> Solutions
                </h1>
                <Button text={"Explore"} onClick={() => router.push("/products")}/>
            </div>
        </div>
    );
}

export default HeroSection;