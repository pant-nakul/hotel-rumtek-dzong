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
    Stethoscope,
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

interface TreatmentType {
    _id: string;
    name: string;
}

interface TreatmentRecord {
    _id: string;
    recordNumber: string;
    patientId: Patient;
    performedBy: Dentist;
    treatmentTypeId?: TreatmentType;
    treatmentName: string;
    procedure: {
        chiefComplaint: string;
        diagnosis: string;
    };
    toothNumbers: string[];
    status: string;
    performedAt: string;
    followUpRequired: boolean;
    followUpDate?: string;
    fee?: number;
    createdAt: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

const statusColors: Record<string, string> = {
    'in-progress': 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
};

const statusLabels: Record<string, string> = {
    'in-progress': 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
};

const pageSizeOptions = [10, 25, 50];

export default function AdminTreatmentRecordsPage() {
    const router = useRouter();
    const [records, setRecords] = useState<TreatmentRecord[]>([]);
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

    // Delete confirmation
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const fetchRecords = useCallback(async () => {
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

            const response = await fetch(`/api/treatment-records?${params}`);
            const data = await response.json();

            if (data.success) {
                setRecords(data.data);
                setPagination(data.pagination);
            } else {
                setError(data.error || 'Failed to fetch treatment records');
            }
        } catch (err) {
            setError('Failed to fetch treatment records');
            console.error('Error fetching treatment records:', err);
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, search, statusFilter, startDate, endDate]);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput);
            setPagination((prev) => ({ ...prev, page: 1 }));
        }, 500);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const handleDeleteRecord = async () => {
        if (!deletingId) return;

        try {
            const response = await fetch(`/api/treatment-records/${deletingId}`, {
                method: 'DELETE',
            });
            const data = await response.json();

            if (data.success) {
                fetchRecords();
                setShowDeleteConfirm(false);
                setDeletingId(null);
            } else {
                setError(data.error || 'Failed to delete treatment record');
            }
        } catch (err) {
            setError('Failed to delete treatment record');
            console.error('Error deleting treatment record:', err);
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
            minimumFractionDigits: 0,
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

    const getActionsForRecord = (record: TreatmentRecord): ActionItem[] => {
        const actions: ActionItem[] = [
            {
                label: 'View',
                icon: <Eye className="w-4 h-4" />,
                onClick: () => router.push(`/admin/treatment-records/${record._id}`),
            },
        ];

        if (record.status !== 'cancelled') {
            actions.push({
                label: 'Edit',
                icon: <Edit className="w-4 h-4" />,
                onClick: () => router.push(`/admin/treatment-records/${record._id}?edit=true`),
            });
            actions.push({
                label: 'Cancel',
                icon: <XCircle className="w-4 h-4" />,
                onClick: () => {
                    setDeletingId(record._id);
                    setShowDeleteConfirm(true);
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
                    <h1 className="text-2xl font-bold text-gray-900">Treatment History</h1>
                    <p className="text-gray-600">View and manage treatment records</p>
                </div>
                <button
                    onClick={() => router.push('/admin/treatment-records/new')}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 transition-opacity"
                >
                    <Plus className="w-5 h-5" />
                    New Record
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
                            placeholder="Search by record#, treatment, or diagnosis..."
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
                ) : records.length === 0 ? (
                    <div className="text-center py-12">
                        <Stethoscope className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No treatment records found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Record #
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Patient
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Treatment
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Diagnosis
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Date
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                                        Fee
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
                                {records.map((record) => (
                                    <tr key={record._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-sm font-medium text-[#4A90D9]">
                                                {record.recordNumber}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {record.patientId?.name || 'Unknown'}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    {record.patientId?.mobileNumber}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-gray-900 max-w-xs truncate">
                                                {record.treatmentName}
                                            </p>
                                            {record.toothNumbers.length > 0 && (
                                                <p className="text-xs text-gray-500">
                                                    Teeth: {record.toothNumbers.join(', ')}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-gray-900 max-w-xs truncate">
                                                {record.procedure?.diagnosis}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {formatDate(record.performedAt)}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {record.fee ? formatCurrency(record.fee) : '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[record.status] ||
                                                    'bg-gray-100 text-gray-700'
                                                    }`}
                                            >
                                                {statusLabels[record.status] || record.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <ActionDropdown actions={getActionsForRecord(record)} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && records.length > 0 && (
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

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            Cancel Treatment Record
                        </h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to cancel this treatment record? This action cannot be
                            undone.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => {
                                    setShowDeleteConfirm(false);
                                    setDeletingId(null);
                                }}
                                className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                                Keep Record
                            </button>
                            <button
                                onClick={handleDeleteRecord}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                                Cancel Record
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
