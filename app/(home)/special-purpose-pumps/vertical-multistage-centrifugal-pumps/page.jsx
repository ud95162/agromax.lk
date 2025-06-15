"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Booster System",
        image: "/special-purpose/Booster System.jpg",
        gallery:[],
        description: " A booster system (or booster pump system) is a pressurization \n" +
            "system designed to increase water pressure and flow rate in \n" +
            "pipelines, particularly in situations where existing pressure is \n" +
            "insufficient to meet demand. These systems are used across \n" +
            "residential, commercial, industrial, and municipal applications.",
        applications:{
            "Residential": "High-rise buildings, villas with poor city pressure",
            "Commercial": "Hotels, malls, office towers",
            "Industrial": "Water supply for processing, cleaning, HVAC",
            "Municipal": "Water distribution networks"
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;