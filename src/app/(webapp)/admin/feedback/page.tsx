'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Search,
    Loader2,
    Eye,
    MessageSquare,
    ChevronLeft,
    ChevronRight,
    Calendar,
    AlertCircle,
    Star,
    TrendingUp,
    Users,
    ThumbsUp,
    Filter,
    Globe,
    Archive,
    EyeOff,
} from 'lucide-react';
import { ActionDropdown } from '@/components/webapp/ActionDropdown';
import { toast } from 'sonner';

// Types
interface Patient {
    _id: string;
    name: string;
    mobileNumber?: string;
    email?: string;
}

interface Appointment {
    _id: string;
    date: string;
    treatmentType?: string;
}

interface Feedback {
    _id: string;
    feedbackNumber: string;
    patientId: Patient;
    appointmentId: Appointment;
    dentistId: { _id: string; name: string };
    ratings: {
        overall: number;
        cleanliness: number;
        waitTime: number;
        staffBehavior: number;
        treatmentExplanation: number;
        valueForMoney: number;
    };
    npsScore: number;
    feedback: string;
    wouldRecommend: boolean;
    visitAgain: boolean;
    publishConsent: boolean;
    isPublished: boolean;
    adminResponse?: string;
    adminRespondedBy?: { _id: string; name: string };
    adminRespondedAt?: string;
    status: string;
    submittedAt: string;
    createdAt: string;
}

interface Analytics {
    totalFeedback: number;
    averageOverallRating: number;
    nps: {
        score: number;
        promoters: number;
        passives: number;
        detractors: number;
    };
    statusBreakdown: {
        pending: number;
        reviewed: number;
        published: number;
    };
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    reviewed: 'bg-blue-100 text-blue-700',
    published: 'bg-green-100 text-green-700',
    archived: 'bg-gray-100 text-gray-700',
};

const statusLabels: Record<string, string> = {
    pending: 'Pending',
    reviewed: 'Reviewed',
    published: 'Published',
    archived: 'Archived',
};

const pageSizeOptions = [10, 25, 50];

// Star rating component
function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    size={size}
                    className={star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                />
            ))}
        </div>
    );
}

// NPS Badge component
function NPSBadge({ score }: { score: number }) {
    const getColor = () => {
        if (score >= 9) return 'bg-green-100 text-green-700';
        if (score >= 7) return 'bg-yellow-100 text-yellow-700';
        return 'bg-red-100 text-red-700';
    };

    return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getColor()}`}>
            NPS: {score}
        </span>
    );
}

export default function AdminFeedbackPage() {
    const router = useRouter();
    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
    const [analytics, setAnalytics] = useState<Analytics | null>(null);
    const [pagination, setPagination] = useState<Pagination>({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showResponseModal, setShowResponseModal] = useState(false);
    const [responseText, setResponseText] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchFeedbacks = useCallback(async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: pagination.page.toString(),
                limit: pagination.limit.toString(),
            });

            if (search) params.append('search', search);
            if (statusFilter !== 'all') params.append('status', statusFilter);
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);

            const response = await fetch(`/api/feedback?${params}`);
            const data = await response.json();

            if (data.success) {
                setFeedbacks(data.data);
                setPagination(data.pagination);
            }
        } catch (error) {
            console.error('Error fetching feedbacks:', error);
            toast.error('Failed to load feedbacks');
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, search, statusFilter, startDate, endDate]);

    const fetchAnalytics = useCallback(async () => {
        try {
            const response = await fetch('/api/feedback/analytics');
            const data = await response.json();

            if (data.success) {
                setAnalytics(data.data);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        }
    }, []);

    useEffect(() => {
        fetchFeedbacks();
    }, [fetchFeedbacks]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const handleAddResponse = async () => {
        if (!selectedFeedback || !responseText.trim()) {
            toast.error('Please enter a response');
            return;
        }

        try {
            setSubmitting(true);
            const response = await fetch(`/api/feedback/${selectedFeedback._id}/response`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ response: responseText }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Response added successfully');
                setShowResponseModal(false);
                setResponseText('');
                setSelectedFeedback(null);
                fetchFeedbacks();
                fetchAnalytics();
            } else {
                toast.error(data.error || 'Failed to add response');
            }
        } catch (error) {
            console.error('Error adding response:', error);
            toast.error('Failed to add response');
        } finally {
            setSubmitting(false);
        }
    };

    const handleTogglePublish = async (feedback: Feedback) => {
        if (!feedback.publishConsent && !feedback.isPublished) {
            toast.error('Cannot publish without patient consent');
            return;
        }

        try {
            const response = await fetch(`/api/feedback/${feedback._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isPublished: !feedback.isPublished }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success(feedback.isPublished ? 'Feedback unpublished' : 'Feedback published');
                fetchFeedbacks();
            } else {
                toast.error(data.error || 'Failed to update feedback');
            }
        } catch (error) {
            console.error('Error toggling publish:', error);
            toast.error('Failed to update feedback');
        }
    };

    const handleArchive = async (feedback: Feedback) => {
        if (!confirm('Are you sure you want to archive this feedback?')) return;

        try {
            const response = await fetch(`/api/feedback/${feedback._id}`, {
                method: 'DELETE',
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Feedback archived successfully');
                fetchFeedbacks();
                fetchAnalytics();
            } else {
                toast.error(data.error || 'Failed to archive feedback');
            }
        } catch (error) {
            console.error('Error archiving feedback:', error);
            toast.error('Failed to archive feedback');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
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
        setSearch('');
        setStatusFilter('all');
        setStartDate('');
        setEndDate('');
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    const getActionItems = (feedback: Feedback) => {
        const items = [
            {
                label: 'View Details',
                icon: <Eye className="h-4 w-4" />,
                onClick: () => {
                    setSelectedFeedback(feedback);
                    setShowDetailModal(true);
                },
            },
            {
                label: feedback.adminResponse ? 'Edit Response' : 'Add Response',
                icon: <MessageSquare className="h-4 w-4" />,
                onClick: () => {
                    setSelectedFeedback(feedback);
                    setResponseText(feedback.adminResponse || '');
                    setShowResponseModal(true);
                },
            },
        ];

        if (feedback.publishConsent) {
            items.push({
                label: feedback.isPublished ? 'Unpublish' : 'Publish',
                icon: feedback.isPublished ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4" />,
                onClick: () => handleTogglePublish(feedback),
            });
        }

        if (feedback.status !== 'archived') {
            items.push({
                label: 'Archive',
                icon: <Archive className="h-4 w-4" />,
                onClick: () => handleArchive(feedback),
            });
        }

        return items;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Guest Feedback</h1>
                    <p className="text-gray-600 mt-1">Manage guest feedback and reviews</p>
                </div>
            </div>

            {/* Analytics Cards */}
            {analytics && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-100 rounded-lg">
                                <Users className="h-5 w-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Feedback</p>
                                <p className="text-xl font-bold text-gray-900">{analytics.totalFeedback}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-yellow-100 rounded-lg">
                                <Star className="h-5 w-5 text-yellow-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Avg. Rating</p>
                                <div className="flex items-center gap-2">
                                    <p className="text-xl font-bold text-gray-900">{analytics.averageOverallRating}</p>
                                    <StarRating rating={Math.round(analytics.averageOverallRating)} size={14} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <TrendingUp className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">NPS Score</p>
                                <p className={`text-xl font-bold ${analytics.nps.score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {analytics.nps.score > 0 ? '+' : ''}{analytics.nps.score}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <ThumbsUp className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Pending Review</p>
                                <p className="text-xl font-bold text-gray-900">{analytics.statusBreakdown.pending}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex-1 min-w-[200px]">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search feedback..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                    </select>

                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                        <span className="text-gray-400">to</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                    </div>

                    <button
                        onClick={clearFilters}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 flex items-center gap-2"
                    >
                        <Filter className="h-4 w-4" />
                        Clear
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
                    </div>
                ) : feedbacks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                        <AlertCircle className="h-12 w-12 mb-4 text-gray-300" />
                        <p className="text-lg font-medium">No feedback found</p>
                        <p className="text-sm">Try adjusting your filters</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Guest
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Rating
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        NPS
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Response
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {feedbacks.map((feedback) => (
                                    <tr key={feedback._id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className="font-medium text-gray-900">{feedback.patientId?.name || 'Unknown'}</p>
                                                <p className="text-xs text-gray-500">{feedback.feedbackNumber}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <StarRating rating={feedback.ratings.overall} size={14} />
                                                <span className="text-sm text-gray-600">{feedback.ratings.overall}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <NPSBadge score={feedback.npsScore} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[feedback.status]}`}>
                                                    {statusLabels[feedback.status]}
                                                </span>
                                                {feedback.isPublished && (
                                                    <Globe className="h-4 w-4 text-green-500" />
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {formatDate(feedback.submittedAt)}
                                        </td>
                                        <td className="px-4 py-3">
                                            {feedback.adminResponse ? (
                                                <span className="text-green-600 text-sm">Responded</span>
                                            ) : (
                                                <span className="text-gray-400 text-sm">Pending</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <ActionDropdown actions={getActionItems(feedback)} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && feedbacks.length > 0 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">Show</span>
                            <select
                                value={pagination.limit}
                                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                                className="px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#4A90D9]"
                            >
                                {pageSizeOptions.map((size) => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>
                            <span className="text-sm text-gray-600">
                                of {pagination.total} results
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page === 1}
                                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <span className="text-sm text-gray-600">
                                Page {pagination.page} of {pagination.totalPages}
                            </span>
                            <button
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page === pagination.totalPages}
                                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {showDetailModal && selectedFeedback && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-900">Feedback Details</h2>
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Patient Info */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">Patient</h3>
                                <p className="font-medium">{selectedFeedback.patientId?.name}</p>
                                <p className="text-sm text-gray-600">{selectedFeedback.feedbackNumber}</p>
                            </div>

                            {/* Ratings */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-3">Ratings</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {Object.entries(selectedFeedback.ratings).map(([key, value]) => (
                                        <div key={key} className="flex items-center justify-between">
                                            <span className="text-sm capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                            <StarRating rating={value} size={14} />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* NPS */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">NPS Score</h3>
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl font-bold">{selectedFeedback.npsScore}/10</span>
                                    <span className="text-sm text-gray-600">
                                        {selectedFeedback.npsScore >= 9 ? 'Promoter' : selectedFeedback.npsScore >= 7 ? 'Passive' : 'Detractor'}
                                    </span>
                                </div>
                            </div>

                            {/* Feedback Text */}
                            {selectedFeedback.feedback && (
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h3 className="text-sm font-medium text-gray-500 mb-2">Feedback</h3>
                                    <p className="text-gray-700">{selectedFeedback.feedback}</p>
                                </div>
                            )}

                            {/* Recommendations */}
                            <div className="flex gap-4">
                                <div className={`flex-1 p-3 rounded-lg ${selectedFeedback.wouldRecommend ? 'bg-green-50' : 'bg-gray-50'}`}>
                                    <p className="text-sm text-gray-500">Would Recommend</p>
                                    <p className={`font-medium ${selectedFeedback.wouldRecommend ? 'text-green-600' : 'text-gray-600'}`}>
                                        {selectedFeedback.wouldRecommend ? 'Yes' : 'No'}
                                    </p>
                                </div>
                                <div className={`flex-1 p-3 rounded-lg ${selectedFeedback.visitAgain ? 'bg-green-50' : 'bg-gray-50'}`}>
                                    <p className="text-sm text-gray-500">Would Visit Again</p>
                                    <p className={`font-medium ${selectedFeedback.visitAgain ? 'text-green-600' : 'text-gray-600'}`}>
                                        {selectedFeedback.visitAgain ? 'Yes' : 'No'}
                                    </p>
                                </div>
                            </div>

                            {/* Admin Response */}
                            {selectedFeedback.adminResponse && (
                                <div className="bg-blue-50 rounded-lg p-4">
                                    <h3 className="text-sm font-medium text-blue-700 mb-2">Admin Response</h3>
                                    <p className="text-gray-700">{selectedFeedback.adminResponse}</p>
                                    {selectedFeedback.adminRespondedBy && (
                                        <p className="text-xs text-gray-500 mt-2">
                                            By {selectedFeedback.adminRespondedBy.name} on {formatDate(selectedFeedback.adminRespondedAt!)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => {
                                    setShowDetailModal(false);
                                    setResponseText(selectedFeedback.adminResponse || '');
                                    setShowResponseModal(true);
                                }}
                                className="px-4 py-2 bg-[#4A90D9] text-white rounded-lg hover:bg-[#3A7BC9]"
                            >
                                {selectedFeedback.adminResponse ? 'Edit Response' : 'Add Response'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Response Modal */}
            {showResponseModal && selectedFeedback && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-lg w-full mx-4">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">
                            {selectedFeedback.adminResponse ? 'Edit Response' : 'Add Response'}
                        </h2>

                        <div className="mb-4">
                            <p className="text-sm text-gray-600 mb-2">
                                Responding to feedback from <strong>{selectedFeedback.patientId?.name}</strong>
                            </p>
                            {selectedFeedback.feedback && (
                                <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700">
                                    &ldquo;{selectedFeedback.feedback}&rdquo;
                                </div>
                            )}
                        </div>

                        <textarea
                            value={responseText}
                            onChange={(e) => setResponseText(e.target.value)}
                            placeholder="Write your response..."
                            className="w-full h-32 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9] resize-none"
                        />

                        <div className="flex justify-end gap-3 mt-4">
                            <button
                                onClick={() => {
                                    setShowResponseModal(false);
                                    setResponseText('');
                                    setSelectedFeedback(null);
                                }}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddResponse}
                                disabled={submitting || !responseText.trim()}
                                className="px-4 py-2 bg-[#4A90D9] text-white rounded-lg hover:bg-[#3A7BC9] disabled:opacity-50 flex items-center gap-2"
                            >
                                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                                {submitting ? 'Saving...' : 'Save Response'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
