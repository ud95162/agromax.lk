"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Hot Oil Pump",
        image: "/special-purpose/Hot Oil Pump.jpg",
        gallery:[],
        description: " A Hot Oil Pump is a specialized centrifugal or positive \n" +
            "displacement pump designed to transfer high-temperature \n" +
            "heat transfer fluids, such as thermal oil or synthetic heat \n" +
            "transfer fluids, safely and efficiently. These pumps are built to \n" +
            "handle temperatures up to 350–400°C (660–750°F) without \n" +
            "the need for external cooling.",
        applications:{
            "Chemical & Petrochemical": "Heating reactors, distillation columns",
            "Plastic & Rubber": "Mold and die temperature control"
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;