"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Submersible Slurry Pump",
        image: "/special-purpose/Submersible Slurry Pump.jpg",
        gallery:[],
        description: " A slurry pump is a type of used to transport slurries, which are \n" +
            "mixtures of liquids (usually water) and solid particles. Slurry \n" +
            "pumps are essential in industries such as mining, dredging, \n" +
            "steel processing, power generation, and chemical processing, \n" +
            "where the handling of abrasive or corrosive fluids",
        applications:{
            "Mining": "Transporting ore slurry and tailings",
            "Dredging": "Moving sediments from riverbeds or harbors",
            "Power Plants": "Handling ash slurry from coal-fired plants"
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;