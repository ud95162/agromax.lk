import React from 'react';
import Image from 'next/image';
import {FooterTopic, FooterTopicContent} from "@/components/layout/footer";

function ContactUs(props) {
    return (
        <div>
            <div className="bg-[url('/services-1.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[80px] text-white leading-[90px] pl-[80px] pb-[40px]"}>
                    Contact
                    <span className={"text-[#97D66B] ml-5"}>US</span>
                </div>
            </div>

            <div className="mx-[80px] my-[64px]">
                <div className="uppercase poppins-text font-semibold text-[40px] tracking-wide">Get answers to all your questions you might have</div>
                <p className="roboto-text text-[20px] leading-[33px] text-[#606060] mt-[24px]">We will answer any questions you may have about our online sales right here</p>
            </div>

            <div className='mx-auto flex flex-row w-fit h-fit mb-[100px]'>
                <Image 
                    src={'/logo-2.png'}
                    alt='Agromax'
                    height={64}
                    width={250}
                    className="mr-[80px] my-auto"
                />
                <div className="flex flex-col gap-[16px] mr-[148px]">
                    <div className={"flex flex-col gap-[14px]"}>
                        <FooterTopic name={"address"} />
                        <div>
                            <FooterTopicContent name={"Agromax Pvt. Ltd."} />
                            <FooterTopicContent name={"No.77, Thottam Road,"} />
                            <FooterTopicContent name={"Malwana, Kaduwela."} />
                        </div>
                    </div>
                    <div className={'gap-2 flex flex-col'}>
                        <FooterTopic name={"open hours"} />
                        <FooterTopicContent name={"Mon - Sat 8.00 - 18.00"} />
                    </div>
                </div>
                <div className="flex flex-col justify-between">
                    <div className={"flex flex-col gap-[14px]"}>
                        <FooterTopic name={"phone"} />
                        <div>
                            <FooterTopicContent  name={"+9411 245 5355"} />
                            <FooterTopicContent  name={"+9476 388 6814"} />
                        </div>
                    </div>
                    <div className={"flex flex-col gap-[35px]"}>
                        <div className={'gap-2 flex flex-col'}>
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