"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Vertical Pipeline Pump",
        image: "/special-purpose/-Pipeline-Pump03-mp4.tif",
        gallery:[],
        description: "Vertical Pipeline Pump is a vertical, inline centrifugal pump \n" +
            "designed to be installed directly into a piping system. Its inline \n" +
            "design  (with suction and discharge ports on the same centre \n" +
            "line ) saves floor space and allows easy integration into vertical \n" +
            "piping networks.",
        applications:{
            "Water Supply Systems": "Boosting pressure in municipal, commercial, or industrial" +
                " networks",
            "Booster Pump Sets": "Integrated in pressure boosting systems for buildings",
            "Fire Fighting": "Installed in fire protection loops where inline piping is used",
            "Industrial Processes": "Cooling water circulation, process water transfer"
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;