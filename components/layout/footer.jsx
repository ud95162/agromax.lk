import React from 'react';
import Image from 'next/image';
import Link from "next/link";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {library} from '@fortawesome/fontawesome-svg-core';
import {fab} from '@fortawesome/free-brands-svg-icons';

library.add(fab);

export const FooterTopic = ({name}) => {
    return (
        <div className={`poppins-text uppercase text-[16px] text-black text-left font-medium`}>
            {name}
        </div>
    )
}

export const FooterTopicContent = ({name}) => {
    return (
        <div className={`poppins-text text-[14px] text-[#AAAAAA] text-left font-medium`}>
            {name}
        </div>
    )
}

const FooterSubTopic = ({name, path, color}) => {
    return (
        <Link
            href={path}
            className={`poppins-text text-[12px] text-center text-[${color}]`}
        >
            {name}
        </Link>
    );
};

function Footer() {
    return (
        <div className={"px-[71px] pt-[71px] pb-4 flex flex-col bg-white"}>
            <div className={"flex flex-row justify-between"}>
                <div className={"flex flex-col gap-[14px]"}>
                    <Image
                        src={"/logo-2.png"}
                        alt={"Logo"}
                        width={164}
                        height={42}
                    />
                    <FooterTopic name={"phone"}/>
                    <div>
                        <FooterTopicContent name={"+9411 245 5355"}/>
                        <FooterTopicContent name={"+9476 388 6814"}/>
                    </div>
                </div>
                <div className={"flex flex-col gap-[14px]"}>
                    <FooterTopic name={"address"}/>
                    <div>
                        <FooterTopicContent name={"Global Resources Solutions"}/>
                        <FooterTopicContent name={"International Pvt. Ltd."}/>
                        <FooterTopicContent name={"No.77, Thottam Road,"}/>
                        <FooterTopicContent name={"Malwana, Kaduwela."}/>
                    </div>
                </div>
                <div className={"flex flex-col gap-[35px]"}>
                    <div className={'gap-2 flex flex-col'}>
                        <FooterTopic name={"email"}/>
                        <FooterTopicContent name={"info@agromax.lk"}/>
                    </div>
                    <div className={'gap-2 flex flex-col'}>
                        <FooterTopic name={"open hours"}/>
                        <FooterTopicContent name={"Mon - Sat 8.00 - 18.00"}/>
                    </div>
                </div>
                <div className={"flex flex-col justify-between pl-[200px]"}>
                    <div
                        className={"flex flex-row gap-3 poppins-text text-[12px] text-[#717171] text-center"}>
                        <FooterSubTopic name={"Home"} path="/" color={"#717171"}/> |
                        <FooterSubTopic name={"About"} path="/about-us" color={"#717171"}/> |
                        <FooterSubTopic name={"Contact"} path="/contact-us" color={"#717171"}/> |
                        <FooterSubTopic name={"Products"} path="/products" color={"#717171"}/>
                    </div>
                    <div className="flex flex-col items-end gap-4">
                        <div className="poppins-text font-medium text-[14px] text-black text-right">
                            Connect With Us
                        </div>
                        <div className="flex flex-row gap-5 justify-end">
                            <a href="https://web.facebook.com/agromaxind" target="_blank"
                               rel="noopener noreferrer">
                                <FontAwesomeIcon icon={['fab', 'facebook-f']}
                                                 className="cursor-pointer"/>
                            </a>
                            <a href="https://www.instagram.com/agromax.lk/" target="_blank"
                               rel="noopener noreferrer">
                                <FontAwesomeIcon icon={['fab', 'instagram']}
                                                 className="cursor-pointer"/>
                            </a>
                            <a href="https://web.facebook.com/agromaxind" target="_blank"
                               rel="noopener noreferrer">
                                <FontAwesomeIcon icon={['fab', 'x-twitter']}
                                                 className="cursor-pointer"/>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
            <hr className="border-t border-[#C9C9C9] mt-[64px] mb-[30px]"/>
            <div className={"flex flex-row justify-between"}>
                <div className={"poppins-text text-[10px] text-[#414141] text-left"}>
                    © 2025 Agromax Inc. All rights reserved.
                    <br/>
                    Designed & Developed By CloudeDesign (Pvt) Ltd.
                </div>
                <div className={"flex flex-row gap-4"}>
                    <FooterSubTopic name={"Term of Use"} path={"/terms-of-use"} color={"#414141"}/>
                    <FooterSubTopic name={"Privacy Policy"} path={"/privacy-policy"}
                                    color={"#414141"}/>
                    <FooterSubTopic name={"Back to Top"} path={"/"} color={"#414141"}/>
                </div>
            </div>
        </div>
    );
}

export default Footer;