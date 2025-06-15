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
            <div className="w-[400px] h-[250px] p-[35px] bg-white">
                <div className="flex flex-row justify-between items-center">
                    <Image
                        src={image}
                        alt={topic}
                        height={62}
                        width={62}
                    />
                    <div className="poppins-text font-semibold text-[20px] text-[#244839] tracking-wider text-center">
                        {topic}
                    </div>
                </div>
                <div className="mt-[28px] poppins-text text-[16px] leading-[36px] text-justify">
                    {content}
                </div>
            </div>
        );
    }
    return (
        <div>
            <div className="bg-[url('/services-1.png')] bg-cover bg-center h-[50vh] flex items-end">
                <div className={"poppins-text font-bold text-[80px] text-white leading-[90px] pl-[80px] pb-[40px]"}>
                    Our
                    <span className={"text-[#97D66B] ml-5"}>Services</span>
                </div>
            </div>

            <div className="mx-[60px] my-[64px] poppins-text text-[20px] leading-[33px] text-justify">
                Agromax water pump customers also benefit from its renowned, reliable door to door after sales
                services. Its technical staff are placed island wide to attend to any customer complaints within
                48 hours in order to serve consumer water needs better.
            </div>

            <div className="flex flex-row justify-between mx-[60px] mb-[64px]">
                {cardData.map(card => (
                    <Card image={card.image} topic={card.topic} content={card.content} key={card.topic} />
                ))}
            </div>
        </div>
    );
}

export default Services;