import React from 'react';
import Image from 'next/image';

function Services(props) {
    const cardData = [
        {image:"/service-card-1.png", topic:"After services", content:"benefit from its renowned, reliable door-to-door after-sales services."},
        {image:"/service-card-2.png", topic:"Customer Complaints", content:"Customer service resolves a customer complaint within 48 hours."},
        {image:"/service-card-3.png", topic:"Technical staff", content:"Its technical staff are placed island-wide to attend to any complaints."},
    ]

    const Card = ({image, topic, content}) => {
        return (
            <div className="w-[330px] h-[200px] md:w-[400px] md:h-[250px] p-[35px] bg-white mx-auto  rounded-md">
                <div className="flex flex-row justify-between items-center">
                    <Image
                        src={image}
                        alt={topic}
                        height={62}
                        width={62}
                    />
                    <div className="poppins-text font-semibold text-[18px] md:text-[20px] text-[#244839] tracking-wider text-center">
                        {topic}
                    </div>
                </div>
                <div className="mt-[28px] poppins-text text-[14px] md:text-[16px] leading-[36px] text-justify">
                    {content}
                </div>
            </div>
        );
    }
    return (
        <div>
            <div className="bg-[url('/services-1.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[40px] " +
                    " lg:text-[80px] text-white" +
                    " leading-[90px]" +
                    " pl-[40px] lg:pl-[80px] pb-[20px] lg:pb-[40px]"}>
                    Our
                    <span className={"text-[#97D66B] ml-5"}>Services</span>
                </div>
            </div>

            <div className="mx-[30px] md:mx-[50px] lg:mx-[60px] my-[64px] poppins-text leading-[33px] text-justify text-[14px] md:text-[16px] lg:text-[20px]">
                Agromax water pump customers also benefit from its renowned, reliable door to door after sales
                services. Its technical staff are placed island wide to attend to any customer complaints within
                48 hours in order to serve consumer water needs better.
            </div>

            <div className="grid grid-cols-1  lg:grid-cols-2 xl:grid-cols-2  gap-[32px] mx-auto lg:mx-[60px] mb-[64px]">
                {cardData.map(card => (
                    <Card image={card.image} topic={card.topic} content={card.content} key={card.topic} />
                ))}
            </div>

        </div>
    );
}

export default Services;