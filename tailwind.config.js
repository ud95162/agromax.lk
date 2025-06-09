// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{html,js}", // This tells Tailwind where to look for your HTML and JS files to apply styles
    ],
    theme: {
        extend: {
            screens: {
                '3xl': '1700px',
                '4xl': '1900px',
            },
        },
    },
}
