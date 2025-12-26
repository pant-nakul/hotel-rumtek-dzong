'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Search,
    Loader2,
    Eye,
    Plus,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    Star,
    MessageSquare,
} from 'lucide-react';
import { toast } from 'sonner';

// Types
interface Appointment {
    _id: string;
    date: string;
    treatmentType?: string;
}

interface Feedback {
    _id: string;
    feedbackNumber: string;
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
    isPublished: boolean;
    adminResponse?: string;
    adminRespondedAt?: string;
    status: string;
    submittedAt: string;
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

export default function UserFeedbackPage() {
    const router = useRouter();
    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
    const [pagination, setPagination] = useState<Pagination>({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    const fetchFeedbacks = useCallback(async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: pagination.page.toString(),
                limit: pagination.limit.toString(),
            });

            if (search) params.append('search', search);

            const response = await fetch(`/api/feedback?${params}`);
            const data = await response.json();

            if (data.success) {
                setFeedbacks(data.data);
                setPagination(data.pagination);
            }
        } catch (error) {
            console.error('Error fetching feedbacks:', error);
            toast.error('Failed to load your feedback');
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, search]);

    useEffect(() => {
        fetchFeedbacks();
    }, [fetchFeedbacks]);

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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Feedback</h1>
                    <p className="text-gray-600 mt-1">View your submitted feedback and responses</p>
                </div>
                <button
                    onClick={() => router.push('/user/feedback/new')}
                    className="flex items-center gap-2 px-4 py-2 bg-[#4A90D9] text-white rounded-lg hover:bg-[#3A7BC9]"
                >
                    <Plus className="h-4 w-4" />
                    Submit Feedback
                </button>
            </div>

            {/* Search */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search your feedback..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9] focus:border-transparent"
                    />
                </div>
            </div>

            {/* Feedback List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="bg-white rounded-xl p-12 flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-[#4A90D9]" />
                    </div>
                ) : feedbacks.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 flex flex-col items-center justify-center text-gray-500">
                        <AlertCircle className="h-12 w-12 mb-4 text-gray-300" />
                        <p className="text-lg font-medium">No feedback yet</p>
                        <p className="text-sm mb-4">Submit feedback after your appointments</p>
                        <button
                            onClick={() => router.push('/user/feedback/new')}
                            className="flex items-center gap-2 px-4 py-2 bg-[#4A90D9] text-white rounded-lg hover:bg-[#3A7BC9]"
                        >
                            <Plus className="h-4 w-4" />
                            Submit Feedback
                        </button>
                    </div>
                ) : (
                    <>
                        {feedbacks.map((feedback) => (
                            <div
                                key={feedback._id}
                                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-sm font-medium text-gray-500">
                                                {feedback.feedbackNumber}
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[feedback.status]}`}>
                                                {statusLabels[feedback.status]}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 mb-2">
                                            <StarRating rating={feedback.ratings.overall} size={18} />
                                            <span className="text-sm text-gray-600">
                                                ({feedback.ratings.overall}/5)
                                            </span>
                                        </div>

                                        {feedback.feedback && (
                                            <p className="text-gray-700 text-sm line-clamp-2 mb-2">
                                                &ldquo;{feedback.feedback}&rdquo;
                                            </p>
                                        )}

                                        <p className="text-xs text-gray-500">
                                            Submitted on {formatDate(feedback.submittedAt)}
                                        </p>

                                        {feedback.adminResponse && (
                                            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <MessageSquare className="h-4 w-4 text-blue-600" />
                                                    <span className="text-sm font-medium text-blue-700">Clinic Response</span>
                                                </div>
                                                <p className="text-sm text-gray-700">{feedback.adminResponse}</p>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => {
                                            setSelectedFeedback(feedback);
                                            setShowDetailModal(true);
                                        }}
                                        className="p-2 hover:bg-gray-100 rounded-lg"
                                    >
                                        <Eye className="h-5 w-5 text-gray-400" />
                                    </button>
                                </div>
                            </div>
                        ))}

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="flex items-center justify-center gap-4 pt-4">
                                <button
                                    onClick={() => handlePageChange(pagination.page - 1)}
                                    disabled={pagination.page === 1}
                                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </button>
                                <span className="text-sm text-gray-600">
                                    Page {pagination.page} of {pagination.totalPages}
                                </span>
                                <button
                                    onClick={() => handlePageChange(pagination.page + 1)}
                                    disabled={pagination.page === pagination.totalPages}
                                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Detail Modal */}
            {showDetailModal && selectedFeedback && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-900">Feedback Details</h2>
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg text-2xl leading-none"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Overall Rating */}
                            <div className="text-center py-4">
                                <StarRating rating={selectedFeedback.ratings.overall} size={28} />
                                <p className="text-sm text-gray-500 mt-1">Overall Rating</p>
                            </div>

                            {/* Detailed Ratings */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-500 mb-3">Detailed Ratings</h3>
                                <div className="space-y-2">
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
                                <h3 className="text-sm font-medium text-gray-500 mb-2">Likelihood to Recommend</h3>
                                <p className="text-2xl font-bold">{selectedFeedback.npsScore}/10</p>
                            </div>

                            {/* Feedback Text */}
                            {selectedFeedback.feedback && (
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h3 className="text-sm font-medium text-gray-500 mb-2">Your Feedback</h3>
                                    <p className="text-gray-700">{selectedFeedback.feedback}</p>
                                </div>
                            )}

                            {/* Admin Response */}
                            {selectedFeedback.adminResponse && (
                                <div className="bg-blue-50 rounded-lg p-4">
                                    <h3 className="text-sm font-medium text-blue-700 mb-2">Clinic Response</h3>
                                    <p className="text-gray-700">{selectedFeedback.adminResponse}</p>
                                    {selectedFeedback.adminRespondedAt && (
                                        <p className="text-xs text-gray-500 mt-2">
                                            Responded on {formatDate(selectedFeedback.adminRespondedAt)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end mt-6">
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
