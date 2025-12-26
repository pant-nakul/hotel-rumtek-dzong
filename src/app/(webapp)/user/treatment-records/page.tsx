'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Search,
    Loader2,
    ChevronLeft,
    ChevronRight,
    Calendar,
    AlertCircle,
    Stethoscope,
    Eye,
} from 'lucide-react';

interface Patient {
    _id: string;
    name: string;
}

interface Dentist {
    _id: string;
    name: string;
}

interface TreatmentRecord {
    _id: string;
    recordNumber: string;
    patientId: Patient;
    performedBy: Dentist;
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

export default function UserTreatmentRecordsPage() {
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
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const fetchRecords = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({
                page: pagination.page.toString(),
                limit: pagination.limit.toString(),
            });

            if (search) params.append('search', search);
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);

            const response = await fetch(`/api/treatment-records?${params}`);
            const data = await response.json();

            if (data.success) {
                setRecords(data.data);
                setPagination(data.pagination);
            } else {
                setError(data.error || 'Failed to fetch treatment history');
            }
        } catch (err) {
            setError('Failed to fetch treatment history');
            console.error('Error fetching treatment history:', err);
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, search, startDate, endDate]);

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
        setStartDate('');
        setEndDate('');
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">My Treatment History</h1>
                <p className="text-gray-600">View your complete treatment records</p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Search */}
                    <div className="relative lg:col-span-2">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search treatments..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                        />
                    </div>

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
                        />
                    </div>
                </div>

                {/* Clear Filters */}
                {(search || startDate || endDate) && (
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

            {/* Content */}
            <div className="space-y-4">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-[#4A90D9]" />
                    </div>
                ) : records.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                        <Stethoscope className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No treatment records found</p>
                    </div>
                ) : (
                    <>
                        {/* Treatment Cards */}
                        {records.map((record) => (
                            <div
                                key={record._id}
                                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                                    <div className="space-y-2 flex-1">
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-semibold text-gray-900">
                                                {record.treatmentName}
                                            </h3>
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[record.status] || 'bg-gray-100 text-gray-700'}`}
                                            >
                                                {statusLabels[record.status] || record.status}
                                            </span>
                                        </div>
                                        <div className="text-sm text-gray-500 space-y-1">
                                            <p>
                                                <span className="font-medium">Diagnosis:</span>{' '}
                                                {record.procedure?.diagnosis || 'N/A'}
                                            </p>
                                            <p>
                                                <span className="font-medium">Date:</span>{' '}
                                                {formatDate(record.performedAt)}
                                            </p>
                                            {record.performedBy && (
                                                <p>
                                                    <span className="font-medium">Doctor:</span>{' '}
                                                    {record.performedBy.name}
                                                </p>
                                            )}
                                            {record.toothNumbers.length > 0 && (
                                                <p>
                                                    <span className="font-medium">Teeth:</span>{' '}
                                                    {record.toothNumbers.join(', ')}
                                                </p>
                                            )}
                                        </div>
                                        {record.followUpRequired && (
                                            <div className="inline-flex items-center gap-1 px-2 py-1 bg-orange-50 text-orange-700 rounded text-xs">
                                                <Calendar className="w-3 h-3" />
                                                Follow-up: {record.followUpDate ? formatDate(record.followUpDate) : 'Required'}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        {record.fee && (
                                            <span className="text-lg font-semibold text-gray-900">
                                                {formatCurrency(record.fee)}
                                            </span>
                                        )}
                                        <button
                                            onClick={() => router.push(`/user/treatment-records/${record._id}`)}
                                            className="flex items-center gap-1 px-3 py-1.5 text-sm text-[#4A90D9] border border-[#4A90D9] rounded-lg hover:bg-[#4A90D9]/5 transition-colors"
                                        >
                                            <Eye className="w-4 h-4" />
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Pagination */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <span className="text-sm text-gray-600">
                                        Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
                                        {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                                        {pagination.total} records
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
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
