import React from 'react';
import Image from 'next/image';

function AboutUs() {

    const cardData = [
        {num: '20+', title: "Years of Experience"},
        {num: '100+', title: "Pump Types"},
        {num: '100+', title: "Professional Staff"},
        {num: '24/7', title: "Customer Support"}
    ]

    const Card = ({num, title}) => {
        return(
            <div className="w-[280px] bg-white rounded-md py-2 mx-auto">
                <div className="poppins-text font-semibold tracking-wide text-[42px] lg:text-[72px] flex justify-center text-[#97D66B]">{num}</div>
                <div className="flex justify-center poppins-text text-[16px]">{title}</div>
            </div>
        );
    }
    return (
        <div >
            <div className="bg-[url('/about-us.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[60px] " +
                    " lg:text-[80px] text-white" +
                    " leading-[90px]" +
                    " pl-[40px] lg:pl-[80px] pb-[20px] lg:pb-[40px]"}>
                    About
                    <span className={"text-[#97D66B] ml-5"}>Us</span>
                </div>
            </div>

            <div className="bg-white">
                <div className={"pt-[70px] md:pt-[76px] lg:pt-[84px] px-[30px] md:px-[50px]" +
                    " lg:px-[80px]"}>
                    <div className={"uppercase poppins-text font-semibold text-[28px]" +
                        " md:text-[35px]" +
                        " lg:text-[40px]" +
                        " tracking-wide flex justify-center"}>
                        Welcome to Agromax
                    </div>
                    <p className={"mt-[30px] md:mt-[36px] lg:mt-[42px] roboto-text text-[14px]" +
                        " md:text-[16px]" +
                        " lg:text-[20px]" +
                        " leading-[33px]" +
                        " text-[#606060] text-justify"}>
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

                    <div className="poppins-text font-semibold text-[28px] md:text-[35px] lg:text-[40px] tracking-wide uppercase mt-[64px]">
                        Why Agromax
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2  md:grid-cols-4 gap-[32px] mt-[48px]">
                        <div className="flex flex-col gap-5 items-center">
                            <div>
                                <Image
                                    src="/about-us-1.png"
                                    width={100}
                                    height={100}
                                    alt={"About us"}
                                />
                            </div>
                            <div className="roboto-text text-[20px] text-center text-[#606060]">
                                Fast Delivery
                            </div>
                        </div>
                        <div className="flex flex-col gap-5 items-center">
                            <div>
                                <Image
                                    src="/about-us-2.png"
                                    width={100}
                                    height={100}
                                    alt={"About us"}
                                />
                            </div>
                            <div className="roboto-text text-[20px] text-center text-[#606060]">
                                High Quality
                            </div>
                        </div>
                        <div className="flex flex-col gap-5 items-center">
                            <div>
                                <Image
                                    src="/about-us-3.png"
                                    width={100}
                                    height={100}
                                    alt={"About us"}
                                />
                            </div>
                            <div className="roboto-text text-[20px] text-center text-[#606060]">
                                5 Year Waranty
                            </div>
                        </div>
                        <div className="flex flex-col gap-5 items-center">
                            <div>
                                <Image
                                    src="/about-us-4.png"
                                    width={100}
                                    height={100}
                                    alt={"About us"}
                                />
                            </div>
                            <div className="roboto-text text-[20px] text-center text-[#606060]">
                                Customer Care
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-[url('/about-us-main-2.png')] bg-cover bg-center px-[30px] md:px-[50px] lg:px-[80px] py-[70px] mt-[64px]">
                    <div className="uppercase poppins-text text-[28px] md:text-[35px] lg:text-[40px] text-white font-semibold tracking-wide">
                        How we do it?
                    </div>
                    <p className="text-[#EDEDED] roboto-text leading-[33px] text-justify mt-[30px] md:mt-[36px] lg:mt-[42px] text-[14px] md:text-[16px] lg:text-[20px] leading-[33px]">
                        Welcome to Agromax, where every product is crafted with precision and care to meet
                        international standards, ensuring the protection of the environment and the health
                        and safety of our customers. Our commitment to excellence extends to providing highly
                        customizable solutions that cater to the unique needs of every Sri Lankan. At Agromax,
                        our pumps are designed with energy efficiency in mind, featuring low power intake and
                        100% copper stators for stable performance and longevity. Our extensive portfolio includes
                        pumps tailored to domestic, industrial, and agricultural sectors, each manufactured with
                        the latest technology to guarantee durability and efficiency. Join us as we revolutionize
                        water-pumping solutions and empower communities across Sri Lanka.
                    </p>
                </div>
            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[32px] mt-[64px] mb-[64px] mx-auto">
                {cardData.map((card) => (
                    <Card num={card.num} title={card.title} key={card.title} />
                ))}
            </div>


        </div>
    );
}

export default AboutUs;