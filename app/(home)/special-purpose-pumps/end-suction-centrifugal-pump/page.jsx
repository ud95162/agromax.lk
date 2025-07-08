"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "End Suction Centrifugal Pump",
        image: "/special-purpose/End Suction Centrifugal Pump.tif",
        gallery:[],
        description: "An end suction centrifugal pump is one of the most commonly used types of \n" +
            "centrifugal pumps. It features a single impeller and is designed with the fluid \n" +
            "inlet on one end (axially) and the outlet on the top (radially). This simple and \n" +
            "compact design makes it ideal for general-purpose fluid transfer.",
        applications:{
            "Industry & Process": "Water transfer, washing systems, cooling water",
            "Irrigation & Agriculture": "Pumping from wells, canals, or reservoirs",
            "Water Supply": "Municipal water pumping and Potable water transfer, irrigation",
            "Agriculture": "Irrigation, drainage systems",
            "Water Treatment": "Pumping treated or raw water"
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;