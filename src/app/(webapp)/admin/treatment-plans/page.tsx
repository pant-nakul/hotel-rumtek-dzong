'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus,
    Search,
    Loader2,
    Eye,
    Edit,
    XCircle,
    ChevronLeft,
    ChevronRight,
    Calendar,
    AlertCircle,
    ClipboardList,
} from 'lucide-react';
import { ActionDropdown, ActionItem } from '@/components/webapp/ActionDropdown';

interface Patient {
    _id: string;
    name: string;
    mobileNumber?: string;
    email?: string;
}

interface Dentist {
    _id: string;
    name: string;
}

interface TreatmentPlan {
    _id: string;
    planNumber: string;
    patientId: Patient;
    dentistId: Dentist;
    name: string;
    status: string;
    totalEstimatedCost: number;
    phases: { name: string; treatments: unknown[] }[];
    validUntil: string;
    consentGiven: boolean;
    createdAt: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    proposed: 'bg-yellow-100 text-yellow-700',
    accepted: 'bg-blue-100 text-blue-700',
    'in-progress': 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
};

const statusLabels: Record<string, string> = {
    draft: 'Draft',
    proposed: 'Proposed',
    accepted: 'Accepted',
    'in-progress': 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
};

const pageSizeOptions = [10, 25, 50];

export default function AdminTreatmentPlansPage() {
    const router = useRouter();
    const [plans, setPlans] = useState<TreatmentPlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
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

    const fetchPlans = useCallback(async () => {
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

            const response = await fetch(`/api/treatment-plans?${params}`);
            const data = await response.json();

            if (data.success) {
                setPlans(data.data);
                setPagination(data.pagination);
            } else {
                setError(data.error || 'Failed to fetch treatment plans');
            }
        } catch (err) {
            setError('Failed to fetch treatment plans');
            console.error('Error fetching treatment plans:', err);
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, search, statusFilter, startDate, endDate]);

    useEffect(() => {
        fetchPlans();
    }, [fetchPlans]);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput);
            setPagination((prev) => ({ ...prev, page: 1 }));
        }, 500);
        return () => clearTimeout(timer);
    }, [searchInput]);

    // Auto-hide success message
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

    const handleCancelPlan = async () => {
        if (!cancellingId) return;

        try {
            const response = await fetch(`/api/treatment-plans/${cancellingId}`, {
                method: 'DELETE',
            });
            const data = await response.json();

            if (data.success) {
                setSuccessMessage('Treatment plan cancelled successfully');
                fetchPlans();
                setShowCancelConfirm(false);
                setCancellingId(null);
            } else {
                setError(data.error || 'Failed to cancel treatment plan');
            }
        } catch (err) {
            setError('Failed to cancel treatment plan');
            console.error('Error cancelling treatment plan:', err);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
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

    const getActionsForPlan = (plan: TreatmentPlan): ActionItem[] => {
        const actions: ActionItem[] = [
            {
                label: 'View',
                icon: <Eye className="w-4 h-4" />,
                onClick: () => router.push(`/admin/treatment-plans/${plan._id}`),
            },
        ];

        // Allow edit only for draft and proposed plans
        if (['draft', 'proposed'].includes(plan.status)) {
            actions.push({
                label: 'Edit',
                icon: <Edit className="w-4 h-4" />,
                onClick: () => router.push(`/admin/treatment-plans/${plan._id}?edit=true`),
            });
        }

        // Allow cancel for non-cancelled and non-completed plans
        if (!['cancelled', 'completed'].includes(plan.status)) {
            actions.push({
                label: 'Cancel',
                icon: <XCircle className="w-4 h-4" />,
                onClick: () => {
                    setCancellingId(plan._id);
                    setShowCancelConfirm(true);
                },
                className: 'text-red-600 hover:bg-red-50',
            });
        }

        return actions;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Treatment Plans</h1>
                    <p className="text-gray-600">Manage patient treatment plans</p>
                </div>
                <button
                    onClick={() => router.push('/admin/treatment-plans/new')}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 transition-opacity"
                >
                    <Plus className="w-5 h-5" />
                    New Treatment Plan
                </button>
            </div>

            {/* Success Message */}
            {successMessage && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <ClipboardList className="w-5 h-5 text-green-500" />
                    <p className="text-green-700">{successMessage}</p>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Search */}
                    <div className="relative lg:col-span-2">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by plan# or name..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                        />
                    </div>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPagination((prev) => ({ ...prev, page: 1 }));
                        }}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                    >
                        <option value="all">All Status</option>
                        <option value="draft">Draft</option>
                        <option value="proposed">Proposed</option>
                        <option value="accepted">Accepted</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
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
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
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
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            placeholder="To"
                        />
                    </div>
                </div>

                {/* Clear Filters */}
                {(search || statusFilter !== 'all' || startDate || endDate) && (
                    <div className="mt-3 flex justify-end">
                        <button
                            onClick={clearFilters}
                            className="text-sm text-[#4A90D9] hover:underline"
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
                        <Loader2 className="w-8 h-8 animate-spin text-[#4A90D9]" />
                    </div>
                ) : plans.length === 0 ? (
                    <div className="text-center py-12">
                        <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No treatment plans found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Plan Number
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Patient
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Plan Name
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Phases
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Total Cost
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
                                {plans.map((plan) => (
                                    <tr key={plan._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-sm font-medium text-[#4A90D9]">
                                                {plan.planNumber}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {plan.patientId?.name || 'Unknown'}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    {plan.patientId?.mobileNumber}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-gray-900 max-w-xs truncate">
                                                {plan.name}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-gray-600">
                                                {plan.phases?.length || 0} phase
                                                {plan.phases?.length !== 1 ? 's' : ''}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="font-medium text-gray-900">
                                                {formatCurrency(plan.totalEstimatedCost)}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {formatDate(plan.validUntil)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[plan.status] ||
                                                    'bg-gray-100 text-gray-700'
                                                    }`}
                                            >
                                                {statusLabels[plan.status] || plan.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <ActionDropdown actions={getActionsForPlan(plan)} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && plans.length > 0 && (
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
                                className="px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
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
                            Cancel Treatment Plan
                        </h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to cancel this treatment plan? This action cannot be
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
                                Keep Plan
                            </button>
                            <button
                                onClick={handleCancelPlan}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                                Cancel Plan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
