'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/components/webapp/AuthContext';
import { UserRole } from '@/lib/types';
import {
    LayoutDashboard,
    Calendar,
    Users,
    UserCog,
    BarChart3,
    Mail,
    Settings,
    LogOut,
    CalendarPlus,
    UserPlus,
    User,
    ChevronLeft,
    ChevronRight,
    BedDouble,
    Wallet,
    ConciergeBell,
    ClipboardList,
    History,
    MessageSquareHeart,
    Building2,
    UtensilsCrossed,
    DoorOpen,
} from 'lucide-react';
import { useState } from 'react';
import { LucideIcon } from 'lucide-react';

interface NavItem {
    label: string;
    href: string;
    icon: LucideIcon;
    disabled?: boolean;
}

// Admin navigation items for hotel management
const adminNavItems: NavItem[] = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Reservations', href: '/admin/reservations', icon: Calendar },
    { label: 'Guests', href: '/admin/guests', icon: Users },
    { label: 'Receptionist Staff', href: '/admin/receptionists', icon: UserCog },
    { label: 'Payments', href: '/admin/payments', icon: Wallet },
    { label: 'Room Types', href: '/admin/room-types', icon: BedDouble },
    { label: 'Room Inventory', href: '/admin/rooms', icon: DoorOpen },
    { label: 'Room Service', href: '/admin/room-service', icon: UtensilsCrossed },
    { label: 'Guest Feedback', href: '/admin/feedback', icon: MessageSquareHeart },
    { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { label: 'Invitations', href: '/admin/invitations', icon: Mail },
    { label: 'Manage Hotel', href: '#', icon: Building2, disabled: true },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
];

// Receptionist (Front Desk) navigation items
const frontDeskNavItems: NavItem[] = [
    { label: 'Dashboard', href: '/frontdesk/dashboard', icon: LayoutDashboard },
    { label: 'Reservations', href: '/frontdesk/reservations', icon: Calendar },
    { label: 'New Reservation', href: '/frontdesk/create-reservation', icon: CalendarPlus },
    { label: 'Check-In/Out', href: '/frontdesk/checkin', icon: DoorOpen },
    { label: 'Guests', href: '/frontdesk/guests', icon: Users },
    { label: 'Room Service', href: '/frontdesk/room-service', icon: ConciergeBell },
    { label: 'Invite Guest', href: '/frontdesk/invite-guest', icon: UserPlus },
    { label: 'Profile', href: '/frontdesk/profile', icon: User },
];

// Guest (User) navigation items
const userNavItems: NavItem[] = [
    { label: 'Dashboard', href: '/user/dashboard', icon: LayoutDashboard },
    { label: 'My Reservations', href: '/user/reservations', icon: Calendar },
    { label: 'Book a Room', href: '/user/book-room', icon: CalendarPlus },
    { label: 'Room Service', href: '/user/room-service', icon: ConciergeBell },
    { label: 'Stay History', href: '/user/stay-history', icon: History },
    { label: 'My Feedback', href: '/user/feedback', icon: MessageSquareHeart },
    { label: 'My Profile', href: '/user/profile', icon: User },
];

export default function Sidebar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();
    const [collapsed, setCollapsed] = useState(false);

    if (!user) return null;

    const getNavItems = (): NavItem[] => {
        switch (user.role) {
            case UserRole.SUPER_ADMIN:
                // Super Admin uses SuperAdminSidebar component
                return adminNavItems;
            case UserRole.ADMIN:
                return adminNavItems;
            case UserRole.FRONT_DESK:
                return frontDeskNavItems;
            case UserRole.USER:
                return userNavItems;
            default:
                return [];
        }
    };

    const getRoleLabel = (): string => {
        switch (user.role) {
            case UserRole.SUPER_ADMIN:
                return 'Super Administrator';
            case UserRole.ADMIN:
                return 'Hotel Manager';
            case UserRole.FRONT_DESK:
                return 'Receptionist';
            case UserRole.USER:
                return 'Guest';
            default:
                return '';
        }
    };

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    const navItems = getNavItems();

    return (
        <aside
            className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-40 flex flex-col ${collapsed ? 'w-20' : 'w-64'
                }`}
        >
            {/* Logo */}
            <div className="h-20 flex items-center justify-center border-b border-gray-100 px-4">
                <Link href="/" className="flex items-center">
                    {collapsed ? (
                        <Image
                            src="/hotel/logo.png"
                            alt="Hotel Logo"
                            width={40}
                            height={40}
                            className="rounded-full"
                        />
                    ) : (
                        <div className="flex items-center gap-2">
                            <Image
                                src="/hotel/logo.png"
                                alt="Hotel Logo"
                                width={40}
                                height={40}
                                className="rounded-full"
                            />
                            <span className="text-lg font-bold text-gray-900">Hotel CMS</span>
                        </div>
                    )}
                </Link>
            </div>

            {/* User Info */}
            <div className={`p-4 border-b border-gray-100 ${collapsed ? 'text-center' : ''}`}>
                <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-500 to-amber-700 flex items-center justify-center text-white font-semibold shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    {!collapsed && (
                        <div className="overflow-hidden">
                            <p className="font-medium text-gray-900 truncate">{user.name}</p>
                            <span className="inline-block px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-700 rounded-full">
                                {getRoleLabel()}
                            </span>
                            <p className="text-xs text-gray-500 mt-1 truncate">
                                {user.countryCode || '+91'} {user.mobileNumber}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                    const Icon = item.icon;
                    const isDisabled = item.disabled;

                    if (isDisabled) {
                        return (
                            <div
                                key={item.label}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-not-allowed opacity-50 text-gray-400 ${collapsed ? 'justify-center px-3' : ''}`}
                                title={collapsed ? `${item.label} (Coming Soon)` : 'Coming Soon'}
                            >
                                <Icon className="w-5 h-5 shrink-0 text-gray-400" />
                                {!collapsed && <span className="font-medium">{item.label}</span>}
                            </div>
                        );
                    }

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                                ? 'bg-gradient-to-r from-amber-500 to-amber-700 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                } ${collapsed ? 'justify-center px-3' : ''}`}
                            title={collapsed ? item.label : undefined}
                        >
                            <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-amber-600'}`} />
                            {!collapsed && <span className="font-medium">{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-gray-100 space-y-2">
                <button
                    onClick={handleLogout}
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors ${collapsed ? 'justify-center px-3' : ''
                        }`}
                    title={collapsed ? 'Logout' : undefined}
                >
                    <LogOut className="w-5 h-5 shrink-0" />
                    {!collapsed && <span className="font-medium">Logout</span>}
                </button>

                {/* Collapse Toggle */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className={`flex items-center gap-3 w-full px-4 py-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors ${collapsed ? 'justify-center px-3' : ''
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
