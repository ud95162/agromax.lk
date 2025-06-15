"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "End Suction Centrifugal Monoblock Pump",
        image: "/special-purpose/Centrifugal Monoblock Pump.tif",
        gallery:[],
        description: " An End Suction Centrifugal Monoblock Pump is a type of pump \n" +
            "where the suction and discharge ports are located on the same \n" +
            "plane, making it compact and easy to install. These pumps are \n" +
            "known for their durability, efficiency, and ability to handle \n" +
            "various fluids. They are widely used in agriculture, industry, and \n" +
            "domestic",
        applications:{
            "Water Supply": "Domestic, municipal, and commercial water distribution",
            "Agriculture & Irrigation": "Lifting water from wells, ponds, or canals",
            "Industrial Applications ": " Cooling water circulation, general liquid transfer",
            "Fire Fighting": "Small fire protection systems",
            "Water Treatment Plants": " Pumping clean or lightly treated water",
            "Chemical Transfer (mild)": "Non-aggressive chemicals and process liquids"
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;