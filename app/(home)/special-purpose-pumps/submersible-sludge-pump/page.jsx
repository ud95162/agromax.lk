"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Submersible Sludge Pump",
        image: "/special-purpose/Booster SystemSubmersible Sludge Pump.tif",
        gallery:[],
        description: "A Submersible Sludge Pump is a robust, submersible pump \n" +
            "specifically designed for pumping sludge, which typically \n" +
            "includes a thick mixture of water and solids—such as mud, \n" +
            "sewage, or slurry—commonly found in industrial, municipal, \n" +
            "and construction environments.",
        applications:{
            "Construction Sites": "Trench or foundation sludge, bentonite slurry",
            "Industrial Plants": "Slurry and sludge from food, chemical, or paper processing",
            "Municipal Wastewater": "Digested sludge, primary or secondary sludge",
            "Mining & Quarrying": "Dewatering sludge with heavy solids from pits"
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;