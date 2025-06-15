"use client"
import React from 'react';
import {BiChevronLeft} from "react-icons/bi";

function SpecialPurpose({pump}) {
    return (
        <div className={"mt-[113px] px-[20px]"}>
            <div className="mt-[16px] px-[16px]">
                <div
                    className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer"
                    onClick={() => router.push('/')}
                >
                    <BiChevronLeft className="w-[18px] h-[22px]" />
                    Go Back
                </div>
            </div>
            <div className="flex flex-row gap-[118px]">

            </div>
        </div>
    );
}

export default SpecialPurpose;