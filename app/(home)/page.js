//app/(home)/page.js
import React from 'react';
import HeroSection from "@/components/home/HeroSection";
import SolutionSection from "@/components/home/SolutionSection";

function Home() {
    return (
        <div>
            <HeroSection/>
            <SolutionSection/>
        </div>
    );
}

export default Home;