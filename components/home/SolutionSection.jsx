import React from 'react';
import Image from "next/image";
import Link from "next/link";

function SolutionSection(props) {
    const solutions = [
        {
            title: "Surface Mount Pumps",
            description: "High-efficiency pumps designed for surface water movement.",
            image: "/solutions/s-1.png",
            bgImg: "/solutions/bgImg-1.png",
            path: "/"
        },
        {
            title: "Engine Driven Pump",
            description: "Fuel-powered performance for remote and rugged use.",
            image: "/solutions/s-2.png",
            bgImg: "/solutions/bgImg-2.png",
            path: "/"
        },
        {
            title: "Submersible Pumps",
            description: "Designed to operate fully submerged for maximum efficiency.",
            image: "/solutions/s-3.png",
            bgImg: "/solutions/bgImg-3.png",
            path: "/"
        },
        {
            title: "Booster Control",
            description: "Advanced system for steady, pressure-managed water delivery.",
            image: "/solutions/s-4.png",
            bgImg: "/solutions/bgImg-4.png",
            path: "/"
        },
        {
            title: "Tube Well Pump",
            description: "High-performance pumping for deep tube well applications.",
            image: "/solutions/s-5.png",
            bgImg: "/solutions/bgImg-5.png",
            path: "/"
        },
        {
            title: "Special Purpose Pump",
            description: "Custom solutions for specialized pumping needs.",
            image: "/solutions/s-6.png",
            bgImg: "/solutions/bgImg-6.png",
            path: "/"
        },
        {
            title: "Solar Pump",
            description: "Harnessing solar power for eco-friendly irrigation.",
            image: "/solutions/s-7.png",
            bgImg: "/solutions/bgImg-7.png",
            path: "/"
        }
    ]

    const SolutionCard = ({number}) => {
        return (
            <div className="relative w-[540px] min-w-[540px] flex-shrink-0">
                <Image
                    src={solutions[number].bgImg}
                    alt={"Solution " + number}
                    width={540}
                    height={212}
                    className="w-full h-[212px] object-cover"
                    style={{width: '540px', height: '212px'}}
                />
                <div
                    className="flex flex-row absolute top-0 left-0 p-[16px] z-10 w-full h-full items-center gap-[33px]">
                    <Image
                        src={solutions[number].image}
                        alt={"Solution " + number}
                        width={180}
                        height={180}
                        className="w-[180px] h-[180px] object-contain flex-shrink-0"
                        style={{width: '180px', height: '180px'}}
                    />
                    <div className="flex flex-col justify-between">
                        <div className="poppins-text font-medium text-[24px] tracking-[3%]">
                            {solutions[number].title}
                        </div>
                        <div className="w-[285px]">
                            <p className="poppins-text text-[11px] tracking-[1%] leading-[16px]">
                                {solutions[number].description}
                            </p>
                        </div>
                        <Link
                            href={solutions[number].path}
                            className="w-fit py-[11.5px] px-[43px] text-[#049047] font-medium roboto-text text-[16px] bg-[#FFFFFF/30] border border-[#049047] rounded"
                        >
                            Explore
                        </Link>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className={"p-[64px] flex flex-col gap-[48px] max-w-4/5 mx-auto"}>
            <div className={"flex flex-row justify-between gap-[100px]"}>
                <div className={"flex flex-col gap-[48px] max-w-["}>
                    <div className="uppercase poppins-text font-semibold text-[48px] tracking-wide">
                        Our Solutions
                    </div>
                    <p className="text-[14px] font-medium roboto-text leading-[24px]">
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
            <div className={"flex flex-row gap-[48px] "}>
                <SolutionCard  number={1}/>
                <SolutionCard  number={2}/>
            </div>
            <div className={"flex flex-row gap-[48px] items-end w-full justify-end"}>
                <SolutionCard  number={3}/>
                <SolutionCard  number={4}/>
            </div>
            <div className={"flex flex-row gap-[48px] pr-[184px]"}>
                <SolutionCard  number={5}/>
                <SolutionCard  number={6}/>
            </div>
        </div>
    );
}

export default SolutionSection;