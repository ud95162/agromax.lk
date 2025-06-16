"use client"
import React from 'react';
import SpecialPurpose from "@/components/SpecialPurpose";

function Page() {

    const pump = {
        name: "Stainless Steel Submersible Pump ( 316 )",
        image: "/special-purpose/Stainless Steel Submersible Pump 316.jpg",
        gallery:[],
        description: "A 316 SS submersible pump is a pump designed to operate \n" +
            "fully submerged in liquid (usually water or wastewater), and it \n" +
            "is constructed with 316 stainless steel for superior corrosion \n" +
            "resistance, particularly in aggressive or corrosive \n" +
            "environments.",
        applications:{
            "Marine & Seawater": "Pumping seawater in desalination, aquaculture, or offshore  \n" +
                "platforms",
            "Chemical Plants": "Handling corrosive wastewater or chemical effluent",
            "Water & Wastewater": "Pumping aggressive wastewater, greywater, or treated  \n" +
                "effluent",
            "Industrial Facilities": "Drainage in corrosive fluid areas",
            "Agriculture/Irrigation": "Pumping brackish or acidic water from wells or tanks",
            "Residential Use": "Wells or sumps in coastal or high-salinity areas"
        }
    }
    return (
        <div>
            <SpecialPurpose pump={pump} />
        </div>
    );
}

export default Page;