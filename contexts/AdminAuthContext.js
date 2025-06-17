//contexts/AdminAuthContext.js
'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

const AdminAuthContext = createContext();

export function AdminAuthProvider({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const checkAuth = () => {
            // Remove localStorage if browser was closed
            if (!sessionStorage.getItem('tabOpen')) {
                localStorage.removeItem('adminLoggedIn');
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminUser');
            }
            sessionStorage.setItem('tabOpen', 'true'); // mark as open

            const isLoggedIn = localStorage.getItem('adminLoggedIn') || sessionStorage.getItem('adminLoggedIn');
            const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');

            if (isLoggedIn === 'true' && token) {
                setIsAuthenticated(true);
                if (pathname === '/admin') {
                    router.push('/admin/dashboard');
                }
            } else {
                setIsAuthenticated(false);
                if (pathname !== '/admin' && pathname.startsWith('/admin')) {
                    router.push('/admin');
                }
            }
            setIsLoading(false);
        };

        checkAuth();

        const handleStorageChange = (e) => {
            if (e.key === 'adminLoggedIn' || e.key === 'adminToken') {
                checkAuth();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [pathname, router]);

    const login = (token, userData = null) => {
        // Store in both localStorage and sessionStorage for persistence
        localStorage.setItem('adminLoggedIn', 'true');
        localStorage.setItem('adminToken', token);
        sessionStorage.setItem('adminLoggedIn', 'true');
        sessionStorage.setItem('adminToken', token);

        if (userData) {
            localStorage.setItem('adminUser', JSON.stringify(userData));
            sessionStorage.setItem('adminUser', JSON.stringify(userData));
        }

        setIsAuthenticated(true);
        router.push('/admin/dashboard');
    };

    const logout = () => {
        // Clear from both storages
        localStorage.removeItem('adminLoggedIn');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        sessionStorage.removeItem('adminLoggedIn');
        sessionStorage.removeItem('adminToken');
        sessionStorage.removeItem('adminUser');

        setIsAuthenticated(false);
        router.push('/admin');
    };

    const getStoredUser = () => {
        try {
            const userData = localStorage.getItem('adminUser') || sessionStorage.getItem('adminUser');
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error('Error parsing stored user data:', error);
            return null;
        }
    };

    const value = {
        isAuthenticated,
        isLoading,
        login,
        logout,
        getStoredUser
    };

    return (
        <AdminAuthContext.Provider value={value}>
            {children}
        </AdminAuthContext.Provider>
    );
}

// Custom hook to use the AdminAuth context
export function useAdminAuth() {
    const context = useContext(AdminAuthContext);
    if (context === undefined) {
        throw new Error('useAdminAuth must be used within an AdminAuthProvider');
    }
    return context;
}

// Optional: Export the context for advanced use cases
export { AdminAuthContext };