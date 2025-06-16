"use client"
import React, {useEffect, useState} from 'react';
import {BiChevronLeft, BiChevronRight} from "react-icons/bi";
import Image from "next/image";
import {useRouter} from "next/navigation";

function SpecialPurpose({pump}) {
    const router = useRouter();
    const [displayImage, setDisplayImage] = useState(pump.image || '/place-holder.jpeg');
    const [gallery, setGallery] = useState(pump.gallery || []);
    const [currentGalleryIndex, setCurrentGalleryIndex] = useState(0);
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        subject: "",
        contactNumber: "",
        message: ""
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null); // null, 'success', 'error'

    useEffect(() => {
        if (pump.gallery.length > 0) {
            setGallery([pump.image, ...pump.gallery]);
        }
    }, []);

    const imagesPerView = 3;
    const maxStartIndex = Math.max(0, gallery.length - imagesPerView);
    const canGoNext = currentGalleryIndex < maxStartIndex;
    const canGoPrevious = currentGalleryIndex > 0;

    const handleNextGallery = () => {
        if (canGoNext) {
            setCurrentGalleryIndex(currentGalleryIndex + 1);
        }
    };

    const handlePreviousGallery = () => {
        if (canGoPrevious) {
            setCurrentGalleryIndex(currentGalleryIndex - 1);
        }
    };

    const getCurrentImages = () => {
        return gallery.slice(currentGalleryIndex, currentGalleryIndex + imagesPerView);
    };

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus(null);

        try {
            // Validate form data
            if (!formData.fullName || !formData.email || !formData.subject || !formData.contactNumber || !formData.message) {
                alert('Please fill in all required fields');
                setIsSubmitting(false);
                return;
            }

            // Prepare data to send
            const dataToSend = {
                ...formData,
                pumpName: pump.name // Include pump name in the email
            };

            // Send to API
            const response = await fetch('/api/send-inquiry', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend)
            });

            const result = await response.json();

            if (response.ok) {
                setSubmitStatus('success');
                // Reset form
                setFormData({
                    fullName: "",
                    email: "",
                    subject: "",
                    contactNumber: "",
                    message: ""
                });

                // Show success message
                alert('Thank you for your inquiry! We will contact you soon with the best solution for your requirements.');
            } else {
                setSubmitStatus('error');
                alert('Failed to send inquiry. Please try again or contact us directly.');
                console.error('API Error:', result);
            }
        } catch (error) {
            setSubmitStatus('error');
            console.error('Error submitting form:', error);
            alert('An error occurred while sending your inquiry. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={"mt-[113px] px-[20px]"}>
            <div className="mt-[16px] px-[16px]">
                <div
                    className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer"
                    onClick={() => router.push('/products')}
                >
                    <BiChevronLeft className="w-[18px] h-[22px]"/>
                    Go Back
                </div>
            </div>
            <div className="flex flex-row gap-[118px] mx-[100px] my-[20px]">
                {/*left*/}
                <div className="flex flex-col gap-[32px]">
                    <div className="w-[400px] h-[320px] bg-white py-10 rounded-lg">
                        <div className="relative w-full h-full">
                            <Image
                                src={displayImage}
                                alt={pump.name}
                                fill
                                className="object-contain"
                            />
                        </div>
                    </div>
                    {gallery.length > 0 && (
                        <div className="flex flex-col gap-[16px]">
                            <div className="flex flex-row gap-[48px] justify-center">
                                {getCurrentImages().map((image, index) => (
                                    <div key={index}
                                         className="relative rounded-md flex justify-center cursor-pointer w-[100px] h-[100px] bg-white">
                                        <Image
                                            src={image}
                                            alt={pump.name}
                                            fill
                                            onClick={() => setDisplayImage(image)}
                                            className="absolute object-contain"
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Navigation Controls */}
                            {gallery.length > imagesPerView && (
                                <div
                                    className="flex flex-row justify-center items-center gap-[16px]">
                                    <button
                                        onClick={handlePreviousGallery}
                                        disabled={!canGoPrevious}
                                        className={`p-2 rounded-full ${
                                            canGoPrevious
                                                ? 'bg-[#049047] text-white hover:bg-[#037a3d] cursor-pointer'
                                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        } transition-colors`}
                                    >
                                        <BiChevronLeft className="w-[18px] h-[18px]"/>
                                    </button>

                                    <div className="flex gap-[8px]">
                                        {Array.from({length: maxStartIndex + 1}, (_, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setCurrentGalleryIndex(index)}
                                                className={`w-[8px] h-[8px] rounded-full ${
                                                    index === currentGalleryIndex
                                                        ? 'bg-[#049047]'
                                                        : 'bg-gray-300'
                                                } transition-colors cursor-pointer`}
                                            />
                                        ))}
                                    </div>

                                    <button
                                        onClick={handleNextGallery}
                                        disabled={!canGoNext}
                                        className={`p-2 rounded-full ${
                                            canGoNext
                                                ? 'bg-[#049047] text-white hover:bg-[#037a3d] cursor-pointer'
                                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        } transition-colors`}
                                    >
                                        <BiChevronRight className="w-[18px] h-[18px]"/>
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                    <div
                        className="poppins-text text-[16px] leading-[32px] tracking-widest text-center">
                        Category: Special purpose
                    </div>
                </div>

                {/*right*/}
                <div>
                    <div
                        className="poppins-text text-[32px] font-semibold tracking-wider mb-[32px]">
                        {pump.name}
                    </div>
                    <div
                        className="poppins-text text-[16px] tracking-widest text-[#606060] leading-[30px] mb-7">
                        {pump.description}
                    </div>
                    <div
                        className="poppins-text font-semibold text-[16px] tracking-widest leading-[30px] text-[#097E41] mb-[16px]">
                        Common Applications
                    </div>

                    {Array.isArray(pump.applications) && pump.applications.length > 0 && (
                        <ul className="list-disc pl-5 text-[16px] text-black leading-[32px] tracking-widest ml-1 font-medium">
                            {pump.applications.map((item, index) => (
                                <li key={index}>{item}</li>
                            ))}
                        </ul>
                    )}

                    {!Array.isArray(pump.applications) && pump.applications && Object.entries(pump.applications).map(([key, value], index) => (
                        <ul key={index}
                            className="list-disc pl-5 text-[16px] text-black leading-[32px] tracking-widest ml-1">
                            <li>
                                <span className="font-medium">{key}</span> - {value}
                            </li>
                        </ul>
                    ))}
                </div>
            </div>

            <div className="flex flex-row gap-[134px] mx-[100px] my-[50px]">
                {/*left*/}
                <div
                    className="w-[40%] mt-10 poppins-text text-[16px] leading-[32px] tracking-widest">
                    Inquire with your needs, and we'll contact you with the best solution tailored
                    to your requirements.
                </div>
                {/*right*/}
                <form onSubmit={handleSubmit} className="w-full">
                    <div className="w-full">
                        <div className="uppercase poppins-text font-semibold tracking-wider">
                            Inquiry now
                        </div>
                        <div className="flex flex-row gap-[36px] mt-[24px] w-full">
                            <div className="flex-1">
                                <div
                                    className="poppins-text text-[16px] font-medium text-[#AAAAAA] mb-[12px]">
                                    Full Name *
                                </div>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    placeholder="Your Name"
                                    required
                                    className="bg-[#CECECE] rounded-lg p-2 w-full mb-4 roboto-text text-[12px] text-[#7D7D7D] px-[18px] py-[9px] mb-[42px]"
                                />

                                <div
                                    className="poppins-text text-[16px] font-medium text-[#AAAAAA]  mb-[12px]">
                                    Email Address *
                                </div>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="example@email.com"
                                    required
                                    className="bg-[#CECECE] rounded-lg p-2 w-full mb-4 roboto-text text-[12px] text-[#7D7D7D] px-[18px] py-[9px] mb-[42px]"
                                />

                                <div
                                    className="poppins-text text-[16px] font-medium text-[#AAAAAA] mb-[12px]">
                                    Subject *
                                </div>
                                <input
                                    type="text"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    placeholder="Type your subject here..."
                                    required
                                    className="bg-[#CECECE] rounded-lg p-2 w-full mb-4 roboto-text text-[12px] text-[#7D7D7D] px-[18px] py-[9px]"
                                />
                            </div>

                            <div className="flex-1">
                                <div
                                    className="poppins-text text-[16px] font-medium text-[#AAAAAA] mb-[12px]">
                                    Contact Number *
                                </div>
                                <input
                                    type="text"
                                    name="contactNumber"
                                    value={formData.contactNumber}
                                    onChange={handleChange}
                                    placeholder="+94xxxxxxxxx"
                                    required
                                    className="bg-[#CECECE] rounded-lg p-2 w-full mb-4 roboto-text text-[12px] text-[#7D7D7D] px-[18px] py-[9px] mb-[42px]"
                                />

                                <div
                                    className="poppins-text text-[16px] font-medium text-[#AAAAAA] mb-[12px]">
                                    Message *
                                </div>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Type your message here..."
                                    required
                                    className="bg-[#CECECE] rounded-lg p-2 w-full h-[154px] roboto-text text-[12px] text-[#7D7D7D] px-[18px] py-[9px] resize-none"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={`mt-[24px] px-6 py-2 rounded-md roboto-text font-medium text-[16px] tracking-wider transition-colors ${
                                    isSubmitting
                                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                        : 'bg-[#049047] text-white hover:bg-[#037e3c] cursor-pointer'
                                }`}
                            >
                                {isSubmitting ? 'Sending...' : 'Inquire Now'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SpecialPurpose;