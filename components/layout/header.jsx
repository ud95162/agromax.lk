"use client";

import React, {useEffect, useState} from 'react';
import Image from "next/image";
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import HomeNav from "@/components/home/HomeNav";
import Button from "@/components/Button";
import Login from "@/components/user/Login";
import Register from "@/components/user/Register";
import '@fortawesome/fontawesome-free/css/all.min.css';
import {FiLogOut, FiMenu, FiX, FiPhone} from "react-icons/fi";

function Header() {
    const pathname = usePathname();
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
    const [user, setUser] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    // Check if user is logged in on component mount
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    // Handle scroll effect for header
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close mobile menu on resize to desktop
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768 && mobileMenuOpen) {
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [mobileMenuOpen]);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        // Cleanup on unmount
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [mobileMenuOpen]);

    const handleSignInClick = () => {
        if (user) {
            handleLogout();
        } else {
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
        setMobileMenuOpen(false); // Close mobile menu on logout
    };

    const handleAuthSuccess = () => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setShowAuthModal(false);
    };

    const switchToRegister = () => setAuthMode('register');
    const switchToLogin = () => setAuthMode('login');
    const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
    const closeMobileMenu = () => setMobileMenuOpen(false);

    return (
        <>
            <header className={`
                fixed top-0 left-0 right-0 z-50 
                flex flex-row  items-center 
                py-3 px-3 justify-between sm:py-4 md:py-[24px] lg:px-[40px] xl:px-[50px]
                transition-all duration-300 ease-in-out
                bg-white
                ${isScrolled ? 'shadow-md backdrop-blur-sm bg-white/95' : ''}
                w-screen max-w-full overflow-hidden
                min-h-[60px] sm:min-h-[70px] md:min-h-[80px]
            `}>
                {/* Mobile menu button */}
                <button
                    className="md:hidden p-1.5 text-gray-700 hover:text-[#097E41] transition-colors rounded-md hover:bg-gray-50 flex-shrink-0"
                    onClick={toggleMobileMenu}
                    aria-label="Toggle menu"
                >
                    <FiMenu size={20} className="sm:w-5 sm:h-5"/>
                </button>

                {/* Logo */}
                <Link href="/" className="flex-shrink-0 flex  md:justify-start md:flex-1 mx-2">
                    <Image
                        src="/logo.png"
                        alt="Logo"
                        width={179}
                        height={42}
                        priority
                        className="w-[100px] h-auto sm:w-[120px] md:w-[150px] lg:w-[179px] transition-all duration-200"
                    />
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex flex-row gap-4 lg:gap-6 xl:gap-[48px] flex-shrink-0 mr-[20px] ml-[20px] xl:mr-[90px] xl:ml-[80px] 2xl:mr-[300px]">
                    <HomeNav navigation='/' isCurrent={pathname === '/'} text='Home'/>
                    <HomeNav navigation='/about-us' isCurrent={pathname === '/about-us'} text='About'/>
                    <HomeNav navigation='/services' isCurrent={pathname === '/services'} text='Services'/>
                    <HomeNav navigation='/products' isCurrent={pathname === '/products'} text='Products'/>
                    <HomeNav navigation='/contact-us' isCurrent={pathname === '/contact-us'} text='Contact us'/>
                </nav>

                {/* Right Section */}
                <div className="flex items-center gap-1 sm:gap-2 md:gap-3 lg:gap-[24px] flex-shrink-0">
                    {/* Cart icon */}
                    <Link
                        href="/cart"
                        className="relative p-1.5 hover:bg-gray-50 rounded-full transition-colors group"
                        aria-label="Shopping cart"
                    >
                        <i className="fa-solid fa-cart-shopping text-[14px] sm:text-[16px] md:text-[18px] lg:text-[20px] text-[#097E41] group-hover:text-[#049047] transition-colors"></i>
                    </Link>

                    {/* Call Us button - responsive visibility */}
                    <div className="hidden lg:block">
                        <Button
                            text="Call Us"
                            onClick={() => {
                                // Add your call functionality here
                                window.open('tel:+1234567890', '_self');
                            }}
                        />
                    </div>

                    {/* Mobile Call button - visible only on small screens */}
                    <button
                        className="lg:hidden p-1.5 text-[#097E41] hover:text-[#049047] hover:bg-gray-50 rounded-full transition-colors"
                        onClick={() => window.open('tel:+1234567890', '_self')}
                        aria-label="Call us"
                    >
                        <FiPhone size={16} className="sm:w-4 sm:h-4"/>
                    </button>

                    {/* Sign In/User Profile - Desktop */}
                    <div className="hidden sm:flex items-center">
                        {user ? (
                            <div className="flex items-center gap-1 md:gap-2 bg-gray-50 rounded-full px-2 py-1.5 md:px-3 md:py-2">
                                <span className="poppins-text font-bold text-xs md:text-sm text-gray-700 truncate max-w-[60px] md:max-w-[80px] lg:max-w-[120px]">
                                    @{user.name?.split(" ")[0]}
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="relative group p-1 text-red-600 hover:text-red-700 transition-colors rounded-full hover:bg-red-50"
                                    aria-label="Logout"
                                >
                                    <FiLogOut size={14} className="md:w-4 md:h-4"/>
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={handleSignInClick}
                                className="flex items-center gap-1 md:gap-2 text-[#097E41] hover:text-[#049047] transition-colors bg-gray-50 hover:bg-gray-100 rounded-full px-2 py-1.5 md:px-3 md:py-2"
                            >
                                <i className="fa-solid fa-user text-xs md:text-sm"></i>
                                <span className="poppins-text font-bold text-xs md:text-sm uppercase hidden sm:inline">
                                    Sign In
                                </span>
                            </button>
                        )}
                    </div>

                    {/* Mobile Sign In/User Profile - visible only on extra small screens */}
                    <div className="sm:hidden">
                        {user ? (
                            <button
                                onClick={handleLogout}
                                className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                                aria-label="Logout"
                            >
                                <FiLogOut size={16}/>
                            </button>
                        ) : (
                            <button
                                onClick={handleSignInClick}
                                className="p-1.5 text-[#097E41] hover:text-[#049047] hover:bg-gray-50 rounded-full transition-colors"
                                aria-label="Sign in"
                            >
                                <i className="fa-solid fa-user text-sm"></i>
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* Mobile Navigation Menu */}
            <div className={`
                fixed inset-0 z-40 md:hidden transition-opacity duration-300
                ${mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}
            `}>
                {/* Backdrop */}
                <div
                    className="absolute inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
                    onClick={closeMobileMenu}
                />

                {/* Menu Panel */}
                <div className={`
                    fixed top-0 left-0 w-[85%] max-w-sm bg-white
                    transform transition-transform duration-300 ease-out
                    ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
                    flex flex-col
                    min-h-screen w-fit
                `}>
                    {/* Header */}
                    <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
                        <Link href="/" onClick={closeMobileMenu}>
                            <Image
                                src="/logo.png"
                                alt="Logo"
                                width={140}
                                height={35}
                                priority
                                className="h-8 w-auto"
                            />
                        </Link>
                        <button
                            onClick={closeMobileMenu}
                            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors"
                            aria-label="Close menu"
                        >
                            <FiX size={20}/>
                        </button>
                    </div>

                    {/* Navigation Items */}
                    <div className="flex-1 overflow-y-auto py-4">
                        <div className="flex flex-col gap-1 px-4">
                            <MobileNavItem
                                href="/"
                                current={pathname === '/'}
                                text="Home"
                                onClick={closeMobileMenu}
                            />
                            <MobileNavItem
                                href="/about-us"
                                current={pathname === '/about-us'}
                                text="About"
                                onClick={closeMobileMenu}
                            />
                            <MobileNavItem
                                href="/services"
                                current={pathname === '/services'}
                                text="Services"
                                onClick={closeMobileMenu}
                            />
                            <MobileNavItem
                                href="/products"
                                current={pathname === '/products'}
                                text="Products"
                                onClick={closeMobileMenu}
                            />
                            <MobileNavItem
                                href="/contact-us"
                                current={pathname === '/contact-us'}
                                text="Contact us"
                                onClick={closeMobileMenu}
                            />
                        </div>

                        {/* Divider */}
                        <div className="h-px bg-gray-200 mx-4 my-4"/>

                        {/* Action Items */}
                        <div className="px-4 space-y-2">
                            <button
                                onClick={() => {
                                    window.open('tel:+1234567890', '_self');
                                    closeMobileMenu();
                                }}
                                className="w-full flex items-center gap-3 py-3 px-4 rounded-lg hover:bg-gray-100 transition-colors text-left"
                            >
                                <FiPhone size={18} className="text-[#097E41]"/>
                                <span className="poppins-text font-medium">Call Us</span>
                            </button>
                        </div>
                    </div>

                    {/* User Section */}
                    <div className="border-t border-gray-100 p-4 bg-gray-50">
                        {user ? (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-[#097E41] rounded-full flex items-center justify-center">
                                        <span className="text-white text-sm font-bold">
                                            {user.name?.charAt(0)?.toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="poppins-text font-bold text-sm text-gray-700">
                                            @{user.name?.split(" ")[0]}
                                        </p>
                                        <p className="text-xs text-gray-500">Signed in</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                                    aria-label="Logout"
                                >
                                    <FiLogOut size={18}/>
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => {
                                    handleSignInClick();
                                    closeMobileMenu();
                                }}
                                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#097E41] text-white rounded-lg hover:bg-[#049047] transition-colors"
                            >
                                <i className="fa-solid fa-user text-sm"></i>
                                <span className="poppins-text font-bold text-sm uppercase">Sign In</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Auth Modal */}
            {showAuthModal && (
                <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 poppins-text p-4">
                    <div className="bg-white p-6 md:p-8 rounded-xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
                        {authMode === 'login' ? (
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-xl md:text-2xl uppercase poppins-text font-semibold tracking-wide text-gray-800">
                                        Sign In
                                    </h2>
                                    <button
                                        onClick={() => setShowAuthModal(false)}
                                        className="text-gray-400 hover:text-red-500 text-2xl transition-colors p-1"
                                        aria-label="Close modal"
                                    >
                                        ×
                                    </button>
                                </div>

                                <Login onClose={handleAuthSuccess}/>

                                <div className="mt-6 text-center">
                                    <p className="text-sm text-gray-600">
                                        Don't have an account?{' '}
                                        <button
                                            onClick={switchToRegister}
                                            className="text-[#097E41] hover:text-[#049047] font-medium transition-colors underline"
                                        >
                                            Sign up here
                                        </button>
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-xl md:text-2xl uppercase poppins-text font-semibold tracking-wide text-gray-800">
                                        Create Account
                                    </h2>
                                    <button
                                        onClick={() => setShowAuthModal(false)}
                                        className="text-gray-400 hover:text-red-500 text-2xl transition-colors p-1"
                                        aria-label="Close modal"
                                    >
                                        ×
                                    </button>
                                </div>

                                <Register onClose={handleAuthSuccess}/>

                                <div className="mt-6 text-center">
                                    <p className="text-sm text-gray-600">
                                        Already have an account?{' '}
                                        <button
                                            onClick={switchToLogin}
                                            className="text-[#097E41] hover:text-[#049047] font-medium transition-colors underline"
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

// Mobile navigation item component
const MobileNavItem = ({href, current, text, onClick}) => (
    <Link href={href} passHref>
        <div
            className={`
                py-3 px-4 rounded-lg transition-all duration-200 
                ${current
                ? 'bg-[#097E41] text-white shadow-sm'
                : 'hover:bg-gray-100 text-gray-700 hover:text-gray-900'
            }
                poppins-text font-medium
            `}
            onClick={onClick}
        >
            {text}
        </div>
    </Link>
);

export default Header;