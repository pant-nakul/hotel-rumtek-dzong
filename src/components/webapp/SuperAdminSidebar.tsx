'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/components/webapp/AuthContext';
import {
    LayoutDashboard,
    Shield,
    Users,
    UserCog,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Building2,
    BarChart3,
    Wallet,
    Hotel,
    CalendarCheck,
    BedDouble,
} from 'lucide-react';
import { useState } from 'react';
import { LucideIcon } from 'lucide-react';

interface NavItem {
    label: string;
    href: string;
    icon: LucideIcon;
}

interface NavSection {
    title: string;
    items: NavItem[];
}

const superAdminNavSections: NavSection[] = [
    {
        title: 'Overview',
        items: [
            { label: 'Super Admin Dashboard', href: '/super-admin/dashboard', icon: Shield },
            { label: 'Manage Hotel Data', href: '/super-admin/hotel', icon: Hotel },
            { label: 'Manage Admins', href: '/super-admin/admins', icon: UserCog },
        ],
    },
    {
        title: 'Admin Access',
        items: [
            { label: 'Admin Dashboard', href: '/admin/dashboard', icon: Building2 },
            { label: 'Reservations', href: '/admin/reservations', icon: CalendarCheck },
            { label: 'Guests', href: '/admin/guests', icon: Users },
            { label: 'Room Types', href: '/admin/room-types', icon: BedDouble },
            { label: 'Receptionists', href: '/admin/receptionists', icon: UserCog },
            { label: 'Payments', href: '/admin/payments', icon: Wallet },
            { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
        ],
    },
    {
        title: 'System',
        items: [
            { label: 'Settings', href: '/admin/settings', icon: Settings },
        ],
    },
];

export default function SuperAdminSidebar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();
    const [collapsed, setCollapsed] = useState(false);

    if (!user) return null;

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    return (
        <aside
            className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-indigo-900 to-indigo-950 transition-all duration-300 z-40 flex flex-col ${collapsed ? 'w-20' : 'w-64'
                }`}
        >
            {/* Logo */}
            <div className="h-20 flex items-center justify-center border-b border-indigo-800 px-4">
                <Link href="/" className="flex items-center">
                    {collapsed ? (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center justify-center text-white font-bold text-lg">
                            H
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center justify-center text-white font-bold text-lg">
                                H
                            </div>
                            <span className="text-white font-bold text-xl">Hotel CMS</span>
                        </div>
                    )}
                </Link>
            </div>

            {/* User Info */}
            <div className={`p-4 border-b border-indigo-800 ${collapsed ? 'text-center' : ''}`}>
                <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center justify-center text-white font-semibold shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    {!collapsed && (
                        <div className="overflow-hidden">
                            <p className="font-medium text-white truncate">{user.name}</p>
                            <span className="inline-block px-2 py-0.5 text-xs font-medium bg-indigo-500/30 text-indigo-200 rounded-full">
                                Super Administrator
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-6">
                {superAdminNavSections.map((section) => (
                    <div key={section.title}>
                        {!collapsed && (
                            <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2 px-3">
                                {section.title}
                            </p>
                        )}
                        <div className="space-y-1">
                            {section.items.map((item) => {
                                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${isActive
                                            ? 'bg-white/10 text-white'
                                            : 'text-indigo-200 hover:bg-white/5 hover:text-white'
                                            } ${collapsed ? 'justify-center' : ''}`}
                                        title={collapsed ? item.label : undefined}
                                    >
                                        <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : ''}`} />
                                        {!collapsed && <span className="font-medium text-sm">{item.label}</span>}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-indigo-800 space-y-2">
                <button
                    onClick={handleLogout}
                    className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-colors ${collapsed ? 'justify-center' : ''
                        }`}
                    title={collapsed ? 'Logout' : undefined}
                >
                    <LogOut className="w-5 h-5 shrink-0" />
                    {!collapsed && <span className="font-medium text-sm">Logout</span>}
                </button>

                {/* Collapse Toggle */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className={`flex items-center gap-3 w-full px-3 py-2 rounded-xl text-indigo-300 hover:bg-white/5 transition-colors ${collapsed ? 'justify-center' : ''
                        }`}
                >
                    {collapsed ? (
                        <ChevronRight className="w-5 h-5" />
                    ) : (
                        <>
                            <ChevronLeft className="w-5 h-5" />
                            <span className="text-sm">Collapse</span>
                        </>
                    )}
                </button>
            </div>
        </aside>
    );
}
