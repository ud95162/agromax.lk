"use client"
import React from 'react';
import Image from "next/image";
import Link from "next/link";
import {useRouter} from "next/navigation";

function SolutionSection(props) {
    const router = useRouter();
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
                        <div className="w-[100px] h-[100px] xl:w-[180px] xl:h-[180px] flex-shrink-0" onClick={()=>{router.push(solutions[number].path)}}>
                            <Image
                                src={solutions[number].image}
                                alt={"Solution " + number}
                                width={180}
                                height={180}
                                className="w-[100px] h-[100px] xl:w-[180px] xl:h-[180px] object-contain"
                            />
                        </div>
                        <div className="poppins-text font-medium text-[20px] text-black leading-tight mb-4" onClick={()=>{router.push(solutions[number].path)}}>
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
        <div className={"px-0 xl:p-[64px] flex flex-col gap-[48px] max-w-4/5 mx-auto mb-10" +
            " lg:mb-0"}>
            <div className={"flex flex-col md:flex-row justify-between mt-6 xl:mt-0 gap-3" +
                " xl:gap-0"}>
                <div className={"flex flex-col gap-3 xl:gap-[48px] max-w-[300px] lg:max-w-[410px]" +
                    " xl:max-w-[540px] "}>
                    <div className="uppercase poppins-text font-semibold text-[25px] md:text-[30px] xl:text-[48px] tracking-wide">
                        Our Solutions
                    </div>
                    <p className="text-[14px] font-medium roboto-text leading-[24px] mb-5 xl:mb-0">
                        Manufacturing of high-quality pumps with global benchmarks to meet customer expectations.
                        Agromax water pump customers also benefit from its renowned, reliable door to door after sales
                        services. Its technical staff
                        are placed island wide to attend to any customer complaints within 48 hours in order to serve
                        consumer
                        water needs better.
                    </p>
                </div>
                <SolutionCard number={0}/>
            </div>
            <div className={"flex flex-col gap-[48px] md:gap-3 md:flex-row justify-between"}>
                <SolutionCard  number={1}/>
                <SolutionCard  number={2}/>
            </div>
            <div className={"flex flex-col md:flex-row gap-[48px] md:gap-3 justify-between"}>
                <SolutionCard  number={3}/>
                <SolutionCard  number={4}/>
            </div>
            <div className={"flex flex-col md:flex-row gap-[48px] md:gap-3 justify-between"}>
                <SolutionCard  number={5}/>
                <SolutionCard  number={6}/>
            </div>
        </div>
    );
}

export default SolutionSection;