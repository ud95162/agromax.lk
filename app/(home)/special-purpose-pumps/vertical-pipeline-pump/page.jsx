"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Chemical Pumps",
        image: "/special-purpose/Chemical pumps.jpg",
        gallery:[],
        description: "A chemical pump is specifically designed to handle aggressive, \n" +
            "corrosive, abrasive, or hazardous fluids found in chemical \n" +
            "processing, water treatment, pharmaceuticals, food processing, \n" +
            "and related industries. These pumps must be chemically \n" +
            "resistant, safe, and reliable to prevent leaks, spills, or \n" +
            "contamination.",
        applications:["Chemical Manufacturing", "Pharmaceuticals & Biotech", "Food & Beverage" +
        " Industry"]
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;