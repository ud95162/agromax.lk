//app/(home)/page.js
import React from 'react';
import HeroSection from "@/components/home/HeroSection";
import SolutionSection from "@/components/home/SolutionSection";
import IndustriesSection from "@/components/home/IndustriesSection";
import FeaturedSection from "@/components/home/FeaturedSection";
import {Toaster} from "react-hot-toast";

function Home() {
    return (
        <div>
            <Toaster position="top-right" />
            <HeroSection/>
            <SolutionSection/>
            <IndustriesSection/>
            <FeaturedSection/>
        </div>
    );
}

export default Home;