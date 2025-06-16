"use client";

import React, { useState, useEffect } from 'react';
import Image from "next/image";
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import HomeNav from "@/components/home/HomeNav";
import Button from "@/components/Button";
import Login from "@/components/user/Login";
import Register from "@/components/user/Register";
import '@fortawesome/fontawesome-free/css/all.min.css';
import {FiLogOut} from "react-icons/fi";

function Header() {
    const pathname = usePathname();
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
    const [user, setUser] = useState(null);

    // Check if user is logged in on component mount
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleSignInClick = () => {
        if (user) {
            // User is logged in, show profile menu or logout option
            handleLogout();
        } else {
            // User is not logged in, show auth modal
            setAuthMode('login');
            setShowAuthModal(true);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        sessionStorage.removeItem('adminToken');
        sessionStorage.removeItem('user');
        setUser(null);
    };

    const handleAuthSuccess = () => {
        // Refresh user data after successful login/register
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setShowAuthModal(false);
    };

    const switchToRegister = () => {
        setAuthMode('register');
    };

    const switchToLogin = () => {
        setAuthMode('login');
    };

    return (
        <>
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
                    <HomeNav navigation='/contact-us' isCurrent={pathname === '/contact-us'} text='Contact us' />
                </div>

                <div className="flex items-center gap-[24px]">
                    {/* Cart icon */}
                    <Link href="/cart" className="h-[20px] w-[20px] mr-5">
                        <i className="fa-solid fa-cart-shopping text-[20px] cursor-pointer text-[#097E41] hover:text-[#049047] transition-all"></i>
                    </Link>

                    {/* Call Us button */}
                    <Button text="Call Us" onClick={() => {}} />

                    {/* Sign In/User Profile */}
                    <div className="flex items-center gap-[24px]">
                        {user ? (
                            <div className="flex items-center gap-[12px]">
                                <span className="poppins-text font-bold text-[14px] leading-[24px] text-center uppercase text-gray-700">@{user.name?.split(" ")[0]}</span>
                                <button
                                    onClick={handleLogout}
                                    className="relative group p-2 text-red-600 hover:text-red-700 transition-colors cursor-pointer"
                                >
                                    <FiLogOut size={20} />

                                    <div className="absolute bottom-full  left-1/2 -translate-x-1/2 px-2 py-1 rounded bg-gray-800 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap z-10">
                                        Logout
                                    </div>
                                </button>


                            </div>
                        ) : (
                            <button
                                onClick={handleSignInClick}
                                className="flex items-center gap-[8px] text-[#097E41] hover:text-[#049047] transition-colors"
                            >
                                <i className="fa-solid fa-user text-[18px]"></i>
                                <span className="poppins-text font-bold text-[14px] leading-[24px] text-center uppercase cursor-pointer">Sign In</span>
                            </button>
                        )}
                    </div>


                </div>
            </div>

            {/* Auth Modal */}
            {showAuthModal && (
                <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex justify-center items-center z-50 poppins-text">
                    <div className="bg-white p-8 rounded-xl w-full max-w-md shadow-lg">
                        {authMode === 'login' ? (
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-xl uppercase poppins-text font-semibold tracking-wide">Sign In</h2>
                                    <button
                                        onClick={() => setShowAuthModal(false)}
                                        className="text-gray-500 hover:text-red-500 text-lg cursor-pointer"
                                    >
                                        ×
                                    </button>
                                </div>

                                <Login
                                    onClose={handleAuthSuccess}
                                />

                                <div className="mt-4 text-center">
                                    <p className="text-sm text-gray-600">
                                        Don't have an account?{' '}
                                        <button
                                            onClick={switchToRegister}
                                            className="text-[#097E41] hover:text-[#049047] font-medium cursor-pointer"
                                        >
                                            Sign up here
                                        </button>
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-xl uppercase poppins-text font-semibold tracking-wide">Create Account</h2>
                                    <button
                                        onClick={() => setShowAuthModal(false)}
                                        className="text-gray-500 hover:text-red-500 text-lg cursor-pointer"
                                    >
                                        ×
                                    </button>
                                </div>

                                <Register
                                    onClose={handleAuthSuccess}
                                />

                                <div className="mt-4 text-center">
                                    <p className="text-sm text-gray-600">
                                        Already have an account?{' '}
                                        <button
                                            onClick={switchToLogin}
                                            className="text-[#097E41] hover:text-[#049047] font-medium cursor-pointer"
                                        >
                                            Sign in here
                                        </button>
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

export default Header;