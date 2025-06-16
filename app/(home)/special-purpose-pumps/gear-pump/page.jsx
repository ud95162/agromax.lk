"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "GEAR PUMP",
        image: "/special-purpose/GEAR PUMP.jpg",
        gallery:[],
        description: "A gear pump is a type of positive displacement pump that uses \n" +
            "gears to transfer fluids. It is ideal for high-viscosity liquids, \n" +
            "precise flow, and high-pressure applications—especially when \n" +
            "handling non-corrosive, clean, or lubricating fluids",
        applications:["Oil & Gas", "Chemical Processing","Food & Beverage","Pharmaceuticals","Hydraulic Systems"]
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;