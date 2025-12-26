'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/webapp/AuthContext';
import { UserRole } from '@/lib/types';
import SuperAdminSidebar from '@/components/webapp/SuperAdminSidebar';

export default function SuperAdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, isLoading, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated) {
                router.push('/login');
            } else if (user?.role !== UserRole.SUPER_ADMIN) {
                // Redirect non-super-admins to their respective dashboards
                if (user?.role === UserRole.ADMIN) {
                    router.push('/admin/dashboard');
                } else if (user?.role === UserRole.FRONT_DESK) {
                    router.push('/frontdesk/dashboard');
                } else if (user?.role === UserRole.USER) {
                    router.push('/user/dashboard');
                }
            }
        }
    }, [isLoading, isAuthenticated, user, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4A90D9]"></div>
            </div>
        );
    }

    if (!isAuthenticated || user?.role !== UserRole.SUPER_ADMIN) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <SuperAdminSidebar />
            <main className="ml-64 p-8 transition-all duration-300">
                {children}
            </main>
        </div>
    );
}
