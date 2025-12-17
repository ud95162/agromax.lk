"use client"
import React, { useEffect, useState, useCallback } from 'react';
import { BiChevronLeft } from "react-icons/bi";
import { useRouter } from "next/navigation";
import CategoryCard from "@/components/CategoryCard";
import SpecialPurposeCard from "@/components/SpecialPurposeCard";
import Image from "next/image";
import Link from "next/link";


const Products = () => {
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch("/api/category/active");

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setCategories(data.data || []);
        } catch (e) {
            console.error("Failed to fetch categories", e);
            setError(e.message);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleGoBack = useCallback(() => {
        router.push('/');
    }, [router]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const solutions = [
        {
            title: "Centrifugal Pumps",
            description: "High-efficiency pumps designed for surface water movement.",
            image: "/solutions/s-1.png",
            bgImg: "/solutions/bgImg-1.png",
            path: "/surface-mount-pumps"
        },
        {
            title: "Engine Driven Pump",
            description: "Fuel-powered performance for remote and rugged use.",
            image: "/solutions/s-2.png",
            bgImg: "/solutions/bgImg-2.png",
            path: "/engine-driven-pumps"
        },
        {
            title: "Submersible Pumps",
            description: "Designed to operate fully submerged for maximum efficiency.",
            image: "/solutions/s-3.png",
            bgImg: "/solutions/bgImg-3.png",
            path: "/submersible-pumps"
        },
        {
            title: "Booster Control",
            description: "Advanced system for steady, pressure-managed water delivery.",
            image: "/solutions/s-4.png",
            bgImg: "/solutions/bgImg-4.png",
            path: "/booster-control-system"
        },
        {
            title: "Tube Well Pump",
            description: "High-performance pumping for deep tube well applications.",
            image: "/solutions/s-5.png",
            bgImg: "/solutions/bgImg-5.png",
            path: "/tube-well-pumps"
        },
        {
            title: "Special Purpose Pump",
            description: "Custom solutions for specialized pumping needs.",
            image: "/solutions/s-6.png",
            bgImg: "/solutions/bgImg-6.png",
            path: "/special-purpose-pumps"
        },
        {
            title: "Solar Pump",
            description: "Harnessing solar power for eco-friendly irrigation.",
            image: "/solutions/s-7.png",
            bgImg: "/solutions/bgImg-7.png",
            path: "/solar-pumps"
        }
    ]

    const SolutionCard = ({ number }) => {
        return (
            <div className="w-full md:w-[540px] md:h-[212px] bg-white rounded-lg shadow-sm p-6">
                <div className="lg:flex h-full">

                    <div className=' lg:hidden flex  flex-row gap-2'>
                        <div className="w-[100px] h-[100px] xl:w-[180px] xl:h-[180px] flex-shrink-0">
                            <Image
                                src={solutions[number].image}
                                alt={"Solution " + number}
                                width={180}
                                height={180}
                                className="w-[100px] h-[100px] xl:w-[180px] xl:h-[180px] object-contain"
                            />
                        </div>
                        <div className="poppins-text font-medium text-[20px] text-black leading-tight mb-4">
                            {solutions[number].title}
                        </div>
                    </div>
                    {/* Left - Image */}
                    <div className="hidden lg:block w-[100px] h-[100px] lg:w-[180px] lg:h-[180px] flex-shrink-0 cursor-pointer" onClick={()=>{router.push(solutions[number].path)}}>
                        <Image
                            src={solutions[number].image}
                            alt={"Solution " + number}
                            width={180}
                            height={180}
                            className="w-[100px] h-[100px] lg:w-[180px] lg:h-[180px] object-contain"
                        />
                    </div>

                    {/* Spacer between image and content (48px) */}
                    <div className="md:w-[20px] xl:w-[48px]" />

                    {/* Right - Content */}
                    <div className="flex flex-col lg:justify-between flex-1 h-full">
                        <div>
                            <div className="hidden lg:block poppins-text font-medium text-[20px] xl-text-[24px] text-black leading-tight mb-4 cursor-pointer" onClick={()=>{router.push(solutions[number].path)}}>
                                {solutions[number].title}
                            </div>
                            <p className="poppins-text text-[11px] text-gray-600 leading-[16px] cursor-pointer" onClick={()=>{router.push(solutions[number].path)}}>
                                {solutions[number].description}
                            </p>
                        </div>

                        <div className="flex justify-end">
                            <Link
                                href={solutions[number].path}
                                className="py-[8px] px-[30px] text-[#049047] font-medium roboto-text text-[12px] lg:text-[16px] bg-transparent border border-[#049047] rounded hover:bg-[#049047] hover:text-white transition-colors duration-200"
                            >
                                Explore
                            </Link>
                        </div>
                    </div>

                </div>
            </div>
        );
    };
    return (
        <div>
            <div className="bg-[url('/products.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[40px] " +
                    " lg:text-[80px] text-white" +
                    " leading-[90px]" +
                    " pl-[40px] lg:pl-[80px] pb-[20px] lg:pb-[40px]"}>
                    Our
                    <span className="text-[#97D66B] ml-5">Products</span>
                </div>
            </div>

            {/*<div className="mt-[16px] px-[16px]">*/}
            {/*    <button*/}
            {/*        className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer hover:text-[#065a34] transition-colors"*/}
            {/*        onClick={handleGoBack}*/}
            {/*    >*/}
            {/*        <BiChevronLeft className="w-[18px] h-[22px]" />*/}
            {/*        Go Back*/}
            {/*    </button>*/}
            {/*</div>*/}
            <div className="flex flex-row gap-4 flex-wrap justify-center w-full md:p-3">
                {/*<div className="flex justify-center w-full p-6">*/}
                    <SolutionCard number={0}/>

                {/*</div><div className="flex justify-center">*/}
                    <SolutionCard number={1}/>

                {/*</div><div className="flex justify-center">*/}
                    <SolutionCard number={2}/>

                {/*</div>*/}

                {/*<div className="flex justify-center">*/}
                    <SolutionCard number={3}/>

                {/*</div><div className="flex justify-center">*/}
                    <SolutionCard number={4}/>

                {/*</div><div className="flex justify-center">*/}
                    <SolutionCard number={5}/>

                {/*</div>*/}
                {/*<div className="flex justify-center col-span-3">*/}
                    <SolutionCard number={6}/>
                {/*</div>*/}
            </div>

            {/*<div className="mt-[16px] px-[48px] flex flex-col gap-[32px] mb-15">*/}
            {/*    {loading ? (*/}
            {/*        <div className="text-center text-[#049047] text-xl py-10">*/}
            {/*            Loading categories...*/}
            {/*        </div>*/}
            {/*    ) : error ? (*/}
            {/*        <div className="text-center text-red-500 text-xl py-10">*/}
            {/*            Error: {error}*/}
            {/*            <button*/}
            {/*                onClick={fetchCategories}*/}
            {/*                className="block mx-auto mt-4 px-4 py-2 bg-[#049047] text-white rounded hover:bg-[#065a34] transition-colors"*/}
            {/*            >*/}
            {/*                Retry*/}
            {/*            </button>*/}
            {/*        </div>*/}
            {/*    ) : (*/}
            {/*        <>*/}
            {/*            {categories.map(category => (*/}
            {/*                <CategoryCard category={category} key={category.id} />*/}
            {/*            ))}*/}
            {/*            <SpecialPurposeCard />*/}
            {/*        </>*/}
            {/*    )}*/}
            {/*</div>*/}
        </div>
    );
};

export default Products;