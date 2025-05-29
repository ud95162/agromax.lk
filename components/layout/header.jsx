"use client";

import React, { useState, useEffect } from 'react';
import Image from "next/image";
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import HomeNav from "@/components/home/HomeNav";
import Button from "@/components/Button";

function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            setIsScrolled(scrollTop > 50);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className={`
            absolute top-0 left-0 right-0 z-50 
            flex flex-row justify-between items-center 
            py-[24px] px-[64px] 
            transition-all duration-300 ease-in-out
            ${isScrolled ? 'bg-black/20 backdrop-blur-md shadow-lg' : 'bg-transparent'}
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

            <Button text="Call Us" onClick={() => {}} />
        </div>
    );
}

export default Header;