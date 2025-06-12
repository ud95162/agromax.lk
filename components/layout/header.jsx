"use client";

import React, { useState, useEffect } from 'react';
import Image from "next/image";
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import HomeNav from "@/components/home/HomeNav";
import Button from "@/components/Button";
import '@fortawesome/fontawesome-free/css/all.min.css';

function Header() {
    const pathname = usePathname();

    return (
        <div className={`
            fixed top-0 left-0 right-0 z-50 
            flex flex-row justify-between items-center 
            py-[24px] px-[64px] 
            transition-all duration-300 ease-in-out
            bg-white
        `}>
            <Link href="/">
                <Image
                    src="/logo.png"
                    alt="Logo"
                    width={179}
                    height={42}
                    priority
                />
            </Link>

            <div className="flex flex-row gap-[48px]">
                <HomeNav navigation='/' isCurrent={pathname === '/'} text='Home' />
                <HomeNav navigation='/about-us' isCurrent={pathname === '/about-us'} text='About' />
                <HomeNav navigation='/services' isCurrent={pathname === '/services'} text='Services' />
                <HomeNav navigation='/products' isCurrent={pathname === '/products'} text='Products' />
                <HomeNav navigation='/contact' isCurrent={pathname === '/contact'} text='Contact us' />
            </div>

            <div className="flex items-center gap-[100px]">
                {/* Cart icon */}
                <Link href="/cart" className="h-[20px] w-[20px]">
                    <i className="fa-solid fa-cart-shopping text-[20px] cursor-pointer text-[#097E41] hover:text-[#049047] transition-all "></i>
                </Link>

                {/* Call Us button */}
                <Button text="Call Us" onClick={() => {}} />
            </div>

        </div>
    );
}

export default Header;