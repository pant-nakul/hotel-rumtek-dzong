'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    Users,
    Shield,
    Building2,
    Activity,
    Settings,
    TrendingUp,
    UserCog,
    BarChart3,
    ArrowRight
} from 'lucide-react';

interface SystemStats {
    totalAdmins: number;
    totalFrontDesk: number;
    totalPatients: number;
    totalAppointments: number;
    monthlyRevenue: number;
}

export default function SuperAdminDashboard() {
    const [stats, setStats] = useState<SystemStats>({
        totalAdmins: 0,
        totalFrontDesk: 0,
        totalPatients: 0,
        totalAppointments: 0,
        monthlyRevenue: 0,
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                // Fetch user counts
                const [usersRes, analyticsRes] = await Promise.all([
                    fetch('/api/users?limit=1'),
                    fetch('/api/analytics/dashboard'),
                ]);

                const usersData = await usersRes.json();
                const analyticsData = await analyticsRes.json();

                // Fetch counts for each role
                const [adminsRes, frontDeskRes, patientsRes] = await Promise.all([
                    fetch('/api/users?role=ADMIN&limit=1'),
                    fetch('/api/users?role=FRONT_DESK&limit=1'),
                    fetch('/api/users?role=USER&limit=1'),
                ]);

                const admins = await adminsRes.json();
                const frontDesk = await frontDeskRes.json();
                const patients = await patientsRes.json();

                setStats({
                    totalAdmins: admins.pagination?.total || 0,
                    totalFrontDesk: frontDesk.pagination?.total || 0,
                    totalPatients: patients.pagination?.total || 0,
                    totalAppointments: analyticsData.data?.todayAppointments || 0,
                    monthlyRevenue: analyticsData.data?.monthlyRevenue || 0,
                });
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchStats();
    }, []);

    const statCards = [
        {
            title: 'Total Admins',
            value: stats.totalAdmins,
            icon: Shield,
            color: 'from-indigo-500 to-indigo-600',
            bgColor: 'bg-indigo-50',
            iconColor: '#6366f1',
        },
        {
            title: 'Front Desk Staff',
            value: stats.totalFrontDesk,
            icon: UserCog,
            color: 'from-amber-500 to-amber-600',
            bgColor: 'bg-amber-50',
            iconColor: '#f59e0b',
        },
        {
            title: 'Total Patients',
            value: stats.totalPatients,
            icon: Users,
            color: 'from-emerald-500 to-emerald-600',
            bgColor: 'bg-emerald-50',
            iconColor: '#10b981',
        },
        {
            title: 'Monthly Revenue',
            value: `₹${stats.monthlyRevenue.toLocaleString()}`,
            icon: TrendingUp,
            color: 'from-purple-500 to-purple-600',
            bgColor: 'bg-purple-50',
            iconColor: '#a855f7',
        },
    ];

    const quickLinks = [
        {
            title: 'Manage Admins',
            description: 'View and manage admin users',
            href: '/super-admin/admins',
            icon: Shield,
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-50',
        },
        {
            title: 'System Settings',
            description: 'Configure system-wide settings',
            href: '/admin/settings',
            icon: Settings,
            color: 'text-gray-600',
            bgColor: 'bg-gray-100',
        },
        {
            title: 'View Analytics',
            description: 'Full system analytics and reports',
            href: '/admin/analytics',
            icon: BarChart3,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
        },
        {
            title: 'Go to Admin Panel',
            description: 'Access the admin dashboard',
            href: '/admin/dashboard',
            icon: Building2,
            color: 'text-emerald-600',
            bgColor: 'bg-emerald-50',
        },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white">
                <div className="flex items-center gap-3 mb-2">
                    <Shield className="w-8 h-8" />
                    <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
                </div>
                <p className="text-indigo-100 text-lg">
                    Welcome! You have full system access and can manage all aspects of the application.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.title}
                            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">{card.title}</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">
                                        {isLoading ? '...' : card.value}
                                    </p>
                                </div>
                                <div className={`${card.bgColor} p-4 rounded-xl`}>
                                    <Icon className="w-6 h-6" style={{ color: card.iconColor }} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Quick Links */}
            <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {quickLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="group bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all"
                            >
                                <div className={`${link.bgColor} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                                    <Icon className={`w-6 h-6 ${link.color}`} />
                                </div>
                                <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors flex items-center gap-2">
                                    {link.title}
                                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">{link.description}</p>
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                    <Activity className="w-5 h-5 text-green-500" />
                    <h2 className="text-lg font-semibold text-gray-900">System Status</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-green-700 font-medium">All systems operational</span>
                    </div>
                    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                        <span className="text-gray-600">Database: Connected</span>
                    </div>
                    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                        <span className="text-gray-600">API: Healthy</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
