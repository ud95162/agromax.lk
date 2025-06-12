//app/(home)/layout.js
"use client"
import {usePathname} from "next/navigation";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import {Toaster} from "react-hot-toast";

export default function HomeLayout({ children }) {
    const pathname = usePathname();
    const isAdminRoute = pathname.startsWith("/admin");
    return (
        <div className="w-full ">
            <Toaster position="top-right" />

            {!isAdminRoute && <Header />}
            <main>{children}</main>
            {!isAdminRoute && (
                <Footer/>
            )}
            {!isAdminRoute && <WhatsAppButton />}
        </div>
    )
}