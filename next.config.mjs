/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'agromax.lk',
                pathname: '/wp-content/uploads/**',
            },
            {
                protocol: 'http',
                hostname: '62.72.56.175',
                port: '5001',
                pathname: '/api/uploads/**',
            },
        ],
    },
};

export default nextConfig;
