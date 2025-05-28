import React from 'react';
import Link from "next/link";

function HomeNav({isCurrent, navigation, text}) {
    return (
        <Link
            href={navigation}
            className={`poppins-text font-bold text-[14px] leading-[24px] text-center uppercase ${isCurrent ? "text-[#7ED321]" : "text-white"}`}
        >
            {text}
        </Link>
    );
}

export default HomeNav;