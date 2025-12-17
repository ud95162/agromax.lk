//app/layout.js
import React from "react";
import {Inter, Poppins, Roboto, Roboto_Condensed} from "next/font/google";
import "./globals.css";
import {ThemeProvider} from "@/components/theme-provider.js";

// Font setup
const inter = Inter({subsets: ["latin"], variable: "--font-inter"});
const roboto = Roboto({weight: ["400", "600"], subsets: ["latin"], variable: "--font-roboto"});
const poppins = Poppins({weight: ["400", "600"], subsets: ["latin"], variable: "--font-poppins"});
const robotoCondensed = Roboto_Condensed({
    weight: ["400", "600"],
    subsets: ["latin"],
    variable: "--font-robotoCondensed"
});

export const metadata = {
    title: 'Agromax',
    icons: {
        icon: '/favicon.ico',
        shortcut: '/favicon.ico',
        apple: '/apple-touch-icon.png', // Optional: for Apple devices
    },
}
function RootLayout({children}) {
    return (
        <html
            lang="en"
            suppressHydrationWarning={true}
            className={`${inter.variable} ${roboto.variable} ${poppins.variable} ${robotoCondensed.variable}`}
        >
        <body className="font-sans bg-white">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
                {children}
        </ThemeProvider>
        </body>
        </html>
    );
}

export default RootLayout;
