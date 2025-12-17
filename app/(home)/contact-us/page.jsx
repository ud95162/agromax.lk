import React from 'react';
import Image from 'next/image';
import {FooterTopic, FooterTopicContent} from "@/components/layout/footer";

function ContactUs(props) {
    return (
        <div>
            <div className="bg-[url('/services-1.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[40px] " +
                    " lg:text-[80px] text-white" +
                    " leading-[90px]" +
                    " pl-[40px] lg:pl-[80px] pb-[20px] lg:pb-[40px]"}>
                    Contact
                    <span className={"text-[#97D66B] ml-5"}>US</span>
                </div>
            </div>

            <div className="mx-[40px] md:mx-[60px] lg:mx-[80px] my-[64px]">
                <div className={"uppercase poppins-text font-semibold text-[28px]" +
                    " md:text-[35px]" +
                    " lg:text-[40px]" +
                    " tracking-wide flex justify-center"}>
                    Get answers to all your questions you might have</div>
                <p className="roboto-text text-[18px] md:text-[20px] leading-[33px] text-[#606060] mt-[24px]">We will answer any questions you may have about our online sales right here</p>
            </div>

            <div className="w-full px-4 md:px-10 lg:px-20 mb-[100px]">
                <div className="w-full max-w-[1280px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">

                    {/* Logo */}
                    <div className="flex justify-center sm:justify-start">
                        <Image
                            src={'/logo-2.png'}
                            alt='Agromax'
                            height={64}
                            width={250}
                            className="my-auto"
                        />
                    </div>

                    {/* Address & Hours */}
                    <div className="flex flex-col gap-[16px]">
                        <div className="flex flex-col gap-[14px]">
                            <FooterTopic name={"address"} />
                            <div>
                                <FooterTopicContent name={"Agromax Pvt. Ltd."} />
                                <FooterTopicContent name={"No.77, Thottam Road,"} />
                                <FooterTopicContent name={"Malwana, Kaduwela."} />
                            </div>
                        </div>
                        <div className="gap-2 flex flex-col">
                            <FooterTopic name={"open hours"} />
                            <FooterTopicContent name={"Mon - Sat 9.00 am - 5.00 pm"} />
                        </div>
                    </div>

                    {/* Phone & Email */}
                    <div className="flex flex-col gap-[35px]">
                        <div className="flex flex-col gap-[14px]">
                            <FooterTopic name={"phone"} />
                            <div>
                                <FooterTopicContent name={"+9411 245 5355"} />
                                <FooterTopicContent name={"+9476 388 6814"} />
                            </div>
                        </div>
                        <div className="gap-2 flex flex-col">
                            <FooterTopic name={"email"} />
                            <FooterTopicContent name={"info@agromax.lk"} />
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default ContactUs;