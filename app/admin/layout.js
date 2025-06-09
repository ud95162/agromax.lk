//admin/layout.js
'use client';

import {Inter, Poppins, Roboto, Roboto_Condensed} from "next/font/google";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
    faShieldAlt,
    faShoppingCart,
    faSignOutAlt,
    faTachometerAlt,
    faUser
} from '@fortawesome/free-solid-svg-icons';
import "./../globals.css";
import {AdminAuthProvider, useAdminAuth} from "@/contexts/AdminAuthContext";
import {faProductHunt} from "@fortawesome/free-brands-svg-icons";
import Image from "next/image";
import {Toaster} from "react-hot-toast";

// Font setup
const inter = Inter({subsets: ["latin"], variable: "--font-inter"});
const roboto = Roboto({weight: ["400", "600"], subsets: ["latin"], variable: "--font-roboto"});
const poppins = Poppins({weight: ["400", "600"], subsets: ["latin"], variable: "--font-poppins"});
const robotoCondensed = Roboto_Condensed({
    weight: ["400", "600"],
    subsets: ["latin"],
    variable: "--font-robotoCondensed"
});

function AdminSidebar({onLogout, userData}) {
    const pathname = usePathname();

    const isActiveButton = 'bg-[#097E41] text-white shadow-lg shadow-[#097E41]/25';
    const isNotActiveButton = 'text-gray-700 hover:bg-gradient-to-r hover:from-[#097E41]/10 hover:to-[#065a2e]/10 hover:text-[#097E41] hover:shadow-md';

    const isActive = (path) => {
        if (path === '/admin/dashboard') {
            return pathname === '/admin/dashboard';
        }
        return pathname.startsWith(path);
    };

    return (
        <aside className="w-64 min-h-screen bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 flex flex-col py-8 px-4 shadow-lg">
            {/* Header */}
            <div className="mb-8">
                <Image
                    src={"/logo.png"}
                    alt={"Logo"}
                    width={179}
                    height={42}
                />
            </div>

            {/* Navigation */}
            <nav className="flex flex-col gap-2 flex-1">
                <Link
                    href="/admin/dashboard"
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                        isActive('/admin/dashboard')
                            ? isActiveButton
                            : isNotActiveButton
                    }`}
                >
                    <FontAwesomeIcon icon={faTachometerAlt} className="w-5 h-5" />
                    <span className="font-medium">Dashboard</span>
                </Link>

                <Link
                    href="/admin/products"
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                        isActive('/admin/products')
                            ? isActiveButton
                            : isNotActiveButton
                    }`}
                >
                    <FontAwesomeIcon icon={faProductHunt} className="w-5 h-5" />
                    <span className="font-medium">Products</span>
                </Link>

                <Link
                    href="/admin/categories"
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                        isActive('/admin/categories')
                            ? isActiveButton
                            : isNotActiveButton
                    }`}
                >
                    <FontAwesomeIcon icon={faProductHunt} className="w-5 h-5" />
                    <span className="font-medium">Categories</span>
                </Link>

                <Link
                    href="/admin/subcategories"
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                        isActive('/admin/subcategories')
                            ? isActiveButton
                            : isNotActiveButton
                    }`}
                >
                    <FontAwesomeIcon icon={faProductHunt} className="w-5 h-5" />
                    <span className="font-medium">Subcategories</span>
                </Link>

                <Link
                    href="/admin/orders"
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                        isActive('/admin/orders')
                            ? isActiveButton
                            : isNotActiveButton
                    }`}
                >
                    <FontAwesomeIcon icon={faShoppingCart} className="w-5 h-5" />
                    <span className="font-medium">Orders</span>
                </Link>
            </nav>

            {/* User Section & Logout */}
            <div className="border-t border-gray-200 pt-6 mt-6">
                <div className="flex items-center space-x-3 px-4 py-3 text-gray-600 mb-4 bg-gray-50 rounded-lg">
                    <div className="p-1.5 bg-[#097E41] rounded-[50px] w-7 h-7 flex justify-center items-center">
                        <FontAwesomeIcon icon={faUser} className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-sm font-medium">{userData?.username || 'Admin User'}</span>

                </div>

                <button
                    onClick={onLogout}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group text-gray-700 hover:bg-red-700 hover:text-white hover:shadow-md cursor-pointer"
                >
                    <FontAwesomeIcon icon={faSignOutAlt} className="w-5 h-5 group-hover:text-white transition-colors duration-300" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </aside>    );
}

// Internal component that uses the auth context
function AdminLayoutContent({children}) {
    const pathname = usePathname();
    const {isAuthenticated, isLoading, logout, getStoredUser} = useAdminAuth();

    // Show loading spinner while checking authentication
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    // Determine whether to show sidebar
    const isLoginPage = pathname === '/admin';
    const showSidebar = isAuthenticated && !isLoginPage;
    const userData = getStoredUser();

    return (
        <>
            {showSidebar ? (
                <div className="flex">
                    <AdminSidebar onLogout={logout} userData={userData}/>
                    <main className="flex-1 overflow-y-auto h-screen">{children}</main>
                </div>
            ) : (
                children
            )}
        </>
    );
}

export default function AdminLayout({children}) {
    return (
        <html
            lang="en"
            suppressHydrationWarning={true}
            className={`${inter.variable} ${roboto.variable} ${poppins.variable} ${robotoCondensed.variable}`}
        >
        <body className="font-sans bg-gray-900">
        <AdminAuthProvider>
            <Toaster position="top-right" />
            <AdminLayoutContent>{children}</AdminLayoutContent>
        </AdminAuthProvider>
        </body>
        </html>
    );
}