import React, {useEffect, useState} from 'react';
import {useRouter} from "next/navigation";
import SpecialPurposeCardSmall from "@/components/SpecialPurposeCardSmall";

function SpecialPurposeCard(props) {
    const [maxVisible, setMaxVisible] = useState(4);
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


    useEffect(() => {
        handleResize(); // check size on mount

        window.addEventListener("resize", handleResize); // update on screen resize
        return () => window.removeEventListener("resize", handleResize);

    }, []);

    const handleResize = () => {
        const width = window.innerWidth;

        if (width < 640) {
            setMaxVisible(2); // sm
        } else if (width < 768) {
            setMaxVisible(2); // md
        } else if (width < 1025) {
            setMaxVisible(3); // lg
        } else {
            setMaxVisible(4); // xl and above
        }
    };

    const visibleProducts = pumps.slice(0, maxVisible);

    return (
        <div className="flex flex-col gap-[42px]">
            <div
                className="poppins-text font-semibold text-[24px] md:text-[30px] lg:text-[36px] text-[#606060] uppercase text-center">
                special purpose pumps
            </div>
            <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[48px]">
                {visibleProducts.map((product) => (
                    <div key={product.name} className="flex justify-center">
                        <SpecialPurposeCardSmall product={product} />
                    </div>
                ))}
            </div>

                <div
                    onClick={() => router.push(`/special-purpose-pumps`)}
                    className="w-fit px-[20px] py-[10px] flex justify-center items-center text-[#049047] text-[16px] font-medium roboto-text cursor-pointer bg-white/30 hover:bg-white transition-colors duration-200 self-end rounded-[6px] border border-[#049047] mt-1"
                >
                    View More
                </div>


        </div>
    )
}

export default SpecialPurposeCard;