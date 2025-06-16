"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Diaphragm Pumps",
        image: "/special-purpose/Diaphragm Pump.jpg",
        gallery:['/place-holder.jpeg', '/place-holder.jpeg', '/place-holder.jpeg'],
        description: "Diaphragm pumps are versatile tools used in various industries \n" +
            "for fluid transfer and lower pressure applications requiring \n" +
            "smooth, consistent flow. They're particularly well-suited for \n" +
            "handling a wide range of fluids, including corrosive chemicals, \n" +
            "viscous liquids, and even fluids with solids.",
        applications:{
            "Chemical Industry": " Transferring acids, alkalis, solvents, or corrosive chemicals",
            "Oil & Gas Industry": "Transferring crude oil, drilling mud, or fuel additives",
            "Food & Beverage": "Handling viscous fluids like syrups, sauces, or fruit pulp (sanitary models)",
            "Pharmaceutical": "Transferring sterile fluids in cleanroom environments (using" +
                " hygienic pumps)",
            "Water & Wastewater": "Sludge handling, chemical dosing, dewatering, and pH control",
            "Printing & Ink Industry": "Transferring inks, dyes, and coatings",
            "Cleaning": "Used in clean-in-place systems for pumping cleaning agents or sanitizers",
            "Agriculture": "Spraying fertilizers, pesticides, or irrigation dosing",
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;