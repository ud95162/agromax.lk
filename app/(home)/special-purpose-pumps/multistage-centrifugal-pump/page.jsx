"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Multistage Centrifugal Pump",
        image: "/special-purpose/Multistage Centrifugal Pump.jpg",
        gallery:[],
        description: " A multistage centrifugal pump is a type of pump that uses two \n" +
            "or more impellers (stages) to move fluid through the pump, \n" +
            "providing higher pressure than a single-stage pump. These \n" +
            "impellers are mounted on the same shaft and are arranged in \n" +
            "series",
        applications:["Boiler Feedwater Systems", "Water Supply & Distribution", "Reverse" +
        " Osmosis (RO)", "Industrial Cooling & Chilled Water Systems", "High-Pressure Cleaning Systems"]
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;