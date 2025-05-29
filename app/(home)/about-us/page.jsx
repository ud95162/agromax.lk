import React from 'react';

function AboutUs() {
    return (
        <div className={"bg-white"}>
            <div className="bg-[url('/about-us.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[80px] text-white leading-[90px] pl-[80px] pb-[40px]"}>
                    About
                    <span className={"text-[#97D66B] ml-5"}>Us</span>
                </div>
            </div>

            <div className={"mt-[84px] px-[80px]"}>
                <div className={"uppercase poppins-text font-semibold text-[40px] tracking-wide flex justify-center"}>
                    Welcome to Agromax
                </div>
                <p className={"mt-[42px] roboto-text text-[20px] leading-[33px] text-[#606060] text-justify"}>
                    Your premier destination for water-pumping solutions. With over two decades
                    of experience and expertise in the field, we have continually pushed the
                    boundaries of innovation to deliver top-notch pumping solutions tailored
                    to your needs. Our commitment to excellence is evident in our proven track
                    record of engineering and re-engineering water pumps to excel in diverse
                    conditions, including power fluctuations, climate variations, and soil structures.
                    At Agromax, quality is our priority, which is why we boast a fully-fledged quality
                    control system and local assembly plant, ensuring that every product meets the
                    highest standards. We take pride in our customer-centric approach, striving to
                    exceed expectations and set new industry benchmarks. Join us on our journey as
                    we redefine water-pumping solutions and elevate industry standards.
                </p>
            </div>
        </div>
    );
}

export default AboutUs;