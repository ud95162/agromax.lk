import React from 'react';
import Image from 'next/image';
import Link from "next/link";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {library} from '@fortawesome/fontawesome-svg-core';
import {fab} from '@fortawesome/free-brands-svg-icons';

library.add(fab);

export const FooterTopic = ({name}) => {
    return (
        <div className={`poppins-text uppercase text-[16px] md:text-[16px] text-black text-center md:text-left font-medium`}>
            {name}
        </div>
    )
}

export const FooterTopicContent = ({name}) => {
    return (
        <div className={`poppins-text text-[14px] md:text-[14px] text-[#AAAAAA] text-center lg:text-left font-medium`}>
            {name}
        </div>
    )
}

const FooterSubTopic = ({ name, path, color, scrollToTop }) => {
    const handleClick = (e) => {
        if (scrollToTop) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    return (
        <Link
            href={path || "#"}
            onClick={handleClick}
            className={`poppins-text text-[12px] text-center text-[${color}] hover:underline`}
        >
            {name}
        </Link>
    );
};

function Footer() {
    return (
        <div className={"px-4 md:px-8 lg:px-[71px] pt-8 md:pt-12 lg:pt-[71px] pb-4 flex flex-col bg-white"}>
            {/* Main Footer Content */}
            <div className={"flex flex-col lg:flex-row justify-between gap-8 lg:gap-0"}>
                {/* Logo and Phone Section */}
                <div className={"flex flex-col gap-[14px] text-center lg:text-left"}>
                    <div className="flex justify-center lg:justify-start">
                        <Image
                            src={"/logo-2.png"}
                            alt={"Logo"}
                            width={164}
                            height={42}
                            className="w-32 h-auto md:w-[164px]"
                        />
                    </div>
                    <FooterTopic name={"phone"}/>
                    <div>
                        <FooterTopicContent name={"+9411 245 5355"}/>
                        <FooterTopicContent name={"+9476 388 6814"}/>
                    </div>
                </div>

                {/* Address Section */}
                <div className={"flex flex-col gap-[14px] text-center lg:text-left"}>
                    <FooterTopic name={"address"}/>
                    <div>
                        <FooterTopicContent name={"Global Resources Solutions"}/>
                        <FooterTopicContent name={"International Pvt. Ltd."}/>
                        <FooterTopicContent name={"No.77, Thottam Road,"}/>
                        <FooterTopicContent name={"Malwana, Kaduwela."}/>
                    </div>
                </div>

                {/* Email and Hours Section */}
                <div className={"flex flex-col gap-[35px] md:gap-[25px] text-center lg:text-left"}>
                    <div className={'gap-2 flex flex-col'}>
                        <FooterTopic name={"email"}/>
                        <FooterTopicContent name={"info@agromax.lk"}/>
                    </div>
                    <div className={'gap-2 flex flex-col'}>
                        <FooterTopic name={"open hours"}/>
                        <FooterTopicContent name={"Mon - Sat 8.00 - 18.00"}/>
                    </div>
                </div>

                {/* Navigation and Social Section */}
                <div className={"flex flex-col justify-between lg:pl-[200px] gap-8 lg:gap-0"}>
                    {/* Navigation Links */}
                    <div className={"flex flex-wrap justify-center lg:justify-start gap-2 poppins-text text-[12px] text-[#717171] text-center"}>
                        <FooterSubTopic name={"Home"} path="/" color={"#717171"}/>
                        <span className="hidden sm:inline">|</span>
                        <FooterSubTopic name={"About"} path="/about-us" color={"#717171"}/>
                        <span className="hidden sm:inline">|</span>
                        <FooterSubTopic name={"Contact"} path="/contact-us" color={"#717171"}/>
                        <span className="hidden sm:inline">|</span>
                        <FooterSubTopic name={"Products"} path="/products" color={"#717171"}/>
                    </div>

                    {/* Social Media Section */}
                    <div className="flex flex-col items-center lg:items-end gap-4">
                        <div className="poppins-text font-medium text-[14px] text-black text-center lg:text-right">
                            Connect With Us
                        </div>
                        <div className="flex flex-row gap-5 justify-center lg:justify-end">
                            <a href="https://web.facebook.com/agromaxind" target="_blank"
                               rel="noopener noreferrer"
                               className="w-6 h-6 flex items-center justify-center">
                                <FontAwesomeIcon icon={['fab', 'facebook-f']}
                                                 className="cursor-pointer text-lg hover:text-blue-600 transition-colors"/>
                            </a>
                            <a href="https://www.instagram.com/agromax.lk/" target="_blank"
                               rel="noopener noreferrer"
                               className="w-6 h-6 flex items-center justify-center">
                                <FontAwesomeIcon icon={['fab', 'instagram']}
                                                 className="cursor-pointer text-lg hover:text-pink-600 transition-colors"/>
                            </a>
                            <a href="https://web.facebook.com/agromaxind" target="_blank"
                               rel="noopener noreferrer"
                               className="w-6 h-6 flex items-center justify-center">
                                <FontAwesomeIcon icon={['fab', 'x-twitter']}
                                                 className="cursor-pointer text-lg hover:text-blue-400 transition-colors"/>
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Separator */}
            <hr className="border-t border-[#C9C9C9] mt-8 md:mt-12 lg:mt-[64px] mb-6 lg:mb-[30px]"/>

            {/* Bottom Footer */}
            <div className={"flex flex-col lg:flex-row justify-between items-center lg:items-start gap-4 lg:gap-0"}>
                {/* Copyright */}
                <div className={"poppins-text text-[10px] md:text-[10px] text-[#414141] text-center lg:text-left"}>
                    © 2025 Agromax Inc. All rights reserved.
                    <br className="hidden lg:block"/>
                    <span className="lg:hidden"> </span>
                    Designed & Developed By CloudeDesign (Pvt) Ltd.
                </div>

                {/* Bottom Links */}
                <div className={"flex flex-wrap justify-center lg:justify-end gap-2 md:gap-4"}>
                    <FooterSubTopic name={"Term of Use"} path={"/terms-of-use"} color={"#414141"}/>
                    <span className="text-[#414141]">•</span>
                    <FooterSubTopic name={"Privacy Policy"} path={"/privacy-policy"} color={"#414141"}/>
                    <span className="text-[#414141]">•</span>
                    <FooterSubTopic name={"Back to Top"} scrollToTop={true} color={"#414141"} />
                </div>
            </div>
        </div>
    );
}

export default Footer;