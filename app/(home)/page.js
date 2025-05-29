//app/(home)/page.js
import React from 'react';
import HeroSection from "@/components/home/HeroSection";
import SolutionSection from "@/components/home/SolutionSection";
import IndustriesSection from "@/components/home/IndustriesSection";
import FeaturedSection from "@/components/home/FeaturedSection";

function Home() {
    return (
        <div>
            <HeroSection/>
            <SolutionSection/>
            <IndustriesSection/>
            <FeaturedSection/>
        </div>
    );
}

export default Home;