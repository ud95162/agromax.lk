"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Vertical Multistage Centrifugal Pumps",
        image: "/special-purpose/Vertical Multistage Centrifugal Pumps.jpeg",
        gallery:[],
        description: "Vertical multistage centrifugal pumps are designed for \n" +
            "applications requiring high pressure and/or limited space, such \n" +
            "as water supply systems, building services, and industrial \n" +
            "processes. They consist of multiple impellers stacked vertically, \n" +
            "enhancing pressure generation compared to single-stage \n" +
            "pumps.",
        applications:{
            "Water Boosting Systems": "To increase water pressure in \n" +
                "buildings and industries",
            "Boiler Feed": "Supplying high-pressure water to \n" +
                "boilers",
            "Reverse Osmosis (RO)": "Pressurizing feedwater to pass \n" +
                "through RO membranes",
            "Firefighting Systems": "Delivering constant pressure to \n" +
                "sprinkler and hydrant systems",
            "Irrigation Systems": "Pumping water for drip or sprinkler \n" +
                "irrigation systems",
            "Cleaning & Washing": "High-pressure water for car \n" +
                "washes, CIP (clean-in-place), etc."
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;