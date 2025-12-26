'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus,
    Search,
    Loader2,
    Eye,
    Printer,
    XCircle,
    ChevronLeft,
    ChevronRight,
    Calendar,
    AlertCircle,
} from 'lucide-react';
import { ActionDropdown } from '@/components/webapp/ActionDropdown';

interface Patient {
    _id: string;
    name: string;
    mobileNumber?: string;
    email?: string;
}

interface Prescription {
    _id: string;
    prescriptionNumber: string;
    patientId: Patient;
    prescribedBy: { _id: string; name: string };
    diagnosis: string;
    medications: Array<{
        medicationName: string;
        dosage: string;
        frequency: string;
        duration: string;
    }>;
    status: string;
    validUntil: string;
    createdAt: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    dispensed: 'bg-blue-100 text-blue-700',
    expired: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
};

const statusLabels: Record<string, string> = {
    active: 'Active',
    dispensed: 'Dispensed',
    expired: 'Expired',
    cancelled: 'Cancelled',
};

const pageSizeOptions = [10, 25, 50];

export default function AdminPrescriptionsPage() {
    const router = useRouter();
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState<Pagination>({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });

    // Filters
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Cancel confirmation
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);

    const fetchPrescriptions = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({
                page: pagination.page.toString(),
                limit: pagination.limit.toString(),
            });

            if (search) params.append('search', search);
            if (statusFilter !== 'all') params.append('status', statusFilter);
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);

            const response = await fetch(`/api/prescriptions?${params}`);
            const data = await response.json();

            if (data.success) {
                setPrescriptions(data.data);
                setPagination(data.pagination);
            } else {
                setError(data.error || 'Failed to fetch prescriptions');
            }
        } catch (err) {
            setError('Failed to fetch prescriptions');
            console.error('Error fetching prescriptions:', err);
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, search, statusFilter, startDate, endDate]);

    useEffect(() => {
        fetchPrescriptions();
    }, [fetchPrescriptions]);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput);
            setPagination((prev) => ({ ...prev, page: 1 }));
        }, 500);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const handleCancelPrescription = async () => {
        if (!cancellingId) return;

        try {
            const response = await fetch(`/api/prescriptions/${cancellingId}`, {
                method: 'DELETE',
            });
            const data = await response.json();

            if (data.success) {
                fetchPrescriptions();
                setShowCancelConfirm(false);
                setCancellingId(null);
            } else {
                setError(data.error || 'Failed to cancel prescription');
            }
        } catch (err) {
            setError('Failed to cancel prescription');
            console.error('Error cancelling prescription:', err);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const handlePageChange = (newPage: number) => {
        setPagination((prev) => ({ ...prev, page: newPage }));
    };

    const handlePageSizeChange = (newSize: number) => {
        setPagination((prev) => ({ ...prev, limit: newSize, page: 1 }));
    };

    const clearFilters = () => {
        setSearchInput('');
        setSearch('');
        setStatusFilter('all');
        setStartDate('');
        setEndDate('');
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Room Service Orders</h1>
                    <p className="text-gray-600">Manage guest room service orders</p>
                </div>
                <button
                    onClick={() => router.push('/admin/prescriptions/new')}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:opacity-90 transition-opacity"
                >
                    <Plus className="w-5 h-5" />
                    New Service Order
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Search */}
                    <div className="relative lg:col-span-2">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by order # or category..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                        />
                    </div>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPagination((prev) => ({ ...prev, page: 1 }));
                        }}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Pending</option>
                        <option value="dispensed">Delivered</option>
                        <option value="expired">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                    {/* Date Range */}
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => {
                                setStartDate(e.target.value);
                                setPagination((prev) => ({ ...prev, page: 1 }));
                            }}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                            placeholder="From"
                        />
                    </div>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => {
                                setEndDate(e.target.value);
                                setPagination((prev) => ({ ...prev, page: 1 }));
                            }}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                            placeholder="To"
                        />
                    </div>
                </div>

                {/* Clear Filters */}
                {(search || statusFilter !== 'all' || startDate || endDate) && (
                    <div className="mt-3 flex justify-end">
                        <button
                            onClick={clearFilters}
                            className="text-sm text-amber-600 hover:underline"
                        >
                            Clear all filters
                        </button>
                    </div>
                )}
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
                    </div>
                ) : prescriptions.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500">No room service orders found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Order #
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Guest
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Category
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Items
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Date
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Valid Until
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Status
                                    </th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {prescriptions.map((prescription) => (
                                    <tr key={prescription._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-sm font-medium text-amber-600">
                                                {prescription.prescriptionNumber}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {prescription.patientId?.name || 'Unknown'}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    {prescription.patientId?.mobileNumber}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-gray-900 max-w-xs truncate">
                                                {prescription.diagnosis}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-gray-600">
                                                {prescription.medications?.length || 0} item
                                                {prescription.medications?.length !== 1 ? 's' : ''}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {formatDate(prescription.createdAt)}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {formatDate(prescription.validUntil)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[prescription.status] ||
                                                    'bg-gray-100 text-gray-700'
                                                    }`}
                                            >
                                                {statusLabels[prescription.status] || prescription.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <ActionDropdown
                                                actions={[
                                                    {
                                                        label: 'View',
                                                        icon: <Eye className="w-4 h-4" />,
                                                        onClick: () =>
                                                            router.push(
                                                                `/admin/prescriptions/${prescription._id}`
                                                            ),
                                                    },
                                                    {
                                                        label: 'Print',
                                                        icon: <Printer className="w-4 h-4" />,
                                                        onClick: () =>
                                                            router.push(
                                                                `/admin/prescriptions/${prescription._id}?print=true`
                                                            ),
                                                    },
                                                    ...(prescription.status === 'active'
                                                        ? [
                                                            {
                                                                label: 'Cancel',
                                                                icon: <XCircle className="w-4 h-4" />,
                                                                onClick: () => {
                                                                    setCancellingId(prescription._id);
                                                                    setShowCancelConfirm(true);
                                                                },
                                                                className: 'text-red-600 hover:bg-red-50',
                                                            },
                                                        ]
                                                        : []),
                                                ]}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && prescriptions.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-gray-100">
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-600">
                                Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
                                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                                {pagination.total} results
                            </span>
                            <select
                                value={pagination.limit}
                                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                                className="px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                            >
                                {pageSizeOptions.map((size) => (
                                    <option key={size} value={size}>
                                        {size} per page
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page === 1}
                                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <span className="px-4 py-2 text-sm text-gray-600">
                                Page {pagination.page} of {pagination.totalPages}
                            </span>
                            <button
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page === pagination.totalPages}
                                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Cancel Confirmation Modal */}
            {showCancelConfirm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            Cancel Order
                        </h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to cancel this order? This action cannot be
                            undone.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => {
                                    setShowCancelConfirm(false);
                                    setCancellingId(null);
                                }}
                                className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                                Keep Order
                            </button>
                            <button
                                onClick={handleCancelPrescription}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                                Cancel Order
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
