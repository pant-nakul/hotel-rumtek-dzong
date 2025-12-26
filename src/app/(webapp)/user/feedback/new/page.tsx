'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Loader2,
    Star,
    AlertCircle,
    Calendar,
    CheckCircle,
} from 'lucide-react';
import { toast } from 'sonner';

// Types
interface Appointment {
    _id: string;
    appointmentDateTime: string;
    treatmentType: string;
    status: string;
}

// Interactive Star Rating component
function InteractiveStarRating({
    value,
    onChange,
    label,
}: {
    value: number;
    onChange: (rating: number) => void;
    label: string;
}) {
    const [hover, setHover] = useState(0);

    return (
        <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">{label}</span>
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => onChange(star)}
                        onMouseEnter={() => setHover(star)}
                        onMouseLeave={() => setHover(0)}
                        className="p-0.5 focus:outline-none"
                    >
                        <Star
                            size={24}
                            className={
                                star <= (hover || value)
                                    ? 'text-yellow-400 fill-yellow-400'
                                    : 'text-gray-300'
                            }
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}

// NPS Slider component
function NPSSlider({
    value,
    onChange,
}: {
    value: number;
    onChange: (score: number) => void;
}) {
    const getColor = (score: number) => {
        if (score >= 9) return 'bg-green-500';
        if (score >= 7) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    const getLabel = (score: number) => {
        if (score >= 9) return 'Promoter';
        if (score >= 7) return 'Passive';
        return 'Detractor';
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                    How likely are you to recommend us?
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getColor(value)}`}>
                    {getLabel(value)}
                </span>
            </div>
            <div className="flex items-center gap-1">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                    <button
                        key={score}
                        type="button"
                        onClick={() => onChange(score)}
                        className={`flex-1 py-2 text-xs font-medium rounded transition-colors ${score === value
                            ? getColor(score) + ' text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        {score}
                    </button>
                ))}
            </div>
            <div className="flex justify-between text-xs text-gray-500">
                <span>Not at all likely</span>
                <span>Extremely likely</span>
            </div>
        </div>
    );
}

export default function NewFeedbackPage() {
    const router = useRouter();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Form state
    const [selectedAppointment, setSelectedAppointment] = useState('');
    const [ratings, setRatings] = useState({
        overall: 0,
        cleanliness: 0,
        waitTime: 0,
        staffBehavior: 0,
        treatmentExplanation: 0,
        valueForMoney: 0,
    });
    const [npsScore, setNpsScore] = useState(7);
    const [feedback, setFeedback] = useState('');
    const [wouldRecommend, setWouldRecommend] = useState(false);
    const [visitAgain, setVisitAgain] = useState(false);
    const [publishConsent, setPublishConsent] = useState(false);

    useEffect(() => {
        fetchEligibleAppointments();
    }, []);

    const fetchEligibleAppointments = async () => {
        try {
            setLoading(true);
            // Fetch completed appointments
            const appointmentsRes = await fetch('/api/appointments?status=Completed&limit=50');
            const appointmentsData = await appointmentsRes.json();

            if (!appointmentsData.success) {
                throw new Error('Failed to fetch appointments');
            }

            // Fetch existing feedbacks
            const feedbackRes = await fetch('/api/feedback?limit=100');
            const feedbackData = await feedbackRes.json();

            // Filter appointments that don't have feedback yet
            const feedbackAppointmentIds = new Set(
                feedbackData.success
                    ? feedbackData.data.map((f: { appointmentId: { _id: string } }) => f.appointmentId?._id)
                    : []
            );

            const eligibleAppointments = appointmentsData.data.filter(
                (apt: Appointment) => !feedbackAppointmentIds.has(apt._id)
            );

            setAppointments(eligibleAppointments);
        } catch (error) {
            console.error('Error fetching appointments:', error);
            toast.error('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    };

    const handleRatingChange = (field: keyof typeof ratings, value: number) => {
        setRatings((prev) => ({ ...prev, [field]: value }));
    };

    const validateForm = () => {
        if (!selectedAppointment) {
            toast.error('Please select an appointment');
            return false;
        }

        const ratingFields = Object.entries(ratings);
        for (const [field, value] of ratingFields) {
            if (value < 1) {
                toast.error(`Please rate ${field.replace(/([A-Z])/g, ' $1').trim().toLowerCase()}`);
                return false;
            }
        }

        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            setSubmitting(true);

            const response = await fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    appointmentId: selectedAppointment,
                    ratings,
                    npsScore,
                    feedback,
                    wouldRecommend,
                    visitAgain,
                    publishConsent,
                }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Thank you for your feedback!');
                router.push('/user/feedback');
            } else {
                toast.error(data.error || 'Failed to submit feedback');
            }
        } catch (error) {
            console.error('Error submitting feedback:', error);
            toast.error('Failed to submit feedback');
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-[#4A90D9]" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                >
                    <ArrowLeft className="h-5 w-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Submit Feedback</h1>
                    <p className="text-gray-600">Share your experience with us</p>
                </div>
            </div>

            {appointments.length === 0 ? (
                <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 text-center">
                    <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <h2 className="text-lg font-medium text-gray-900 mb-2">
                        No Appointments Available
                    </h2>
                    <p className="text-gray-600 mb-4">
                        You either don&apos;t have any completed appointments or have already submitted feedback for all of them.
                    </p>
                    <button
                        onClick={() => router.push('/user/appointments')}
                        className="px-4 py-2 bg-[#4A90D9] text-white rounded-lg hover:bg-[#3A7BC9]"
                    >
                        View Appointments
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Appointment Selection */}
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Select Appointment
                        </h2>
                        <div className="space-y-3">
                            {appointments.map((apt) => (
                                <label
                                    key={apt._id}
                                    className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors ${selectedAppointment === apt._id
                                        ? 'border-[#4A90D9] bg-blue-50'
                                        : 'border-gray-100 hover:border-gray-200'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="appointment"
                                        value={apt._id}
                                        checked={selectedAppointment === apt._id}
                                        onChange={(e) => setSelectedAppointment(e.target.value)}
                                        className="hidden"
                                    />
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedAppointment === apt._id
                                        ? 'border-[#4A90D9] bg-[#4A90D9]'
                                        : 'border-gray-300'
                                        }`}>
                                        {selectedAppointment === apt._id && (
                                            <CheckCircle className="h-4 w-4 text-white" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-900">
                                            {apt.treatmentType || 'Dental Appointment'}
                                        </p>
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <Calendar className="h-4 w-4" />
                                            {formatDate(apt.appointmentDateTime)}
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Ratings */}
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Rate Your Experience
                        </h2>
                        <div className="space-y-4">
                            <InteractiveStarRating
                                label="Overall Experience"
                                value={ratings.overall}
                                onChange={(value) => handleRatingChange('overall', value)}
                            />
                            <InteractiveStarRating
                                label="Cleanliness"
                                value={ratings.cleanliness}
                                onChange={(value) => handleRatingChange('cleanliness', value)}
                            />
                            <InteractiveStarRating
                                label="Wait Time"
                                value={ratings.waitTime}
                                onChange={(value) => handleRatingChange('waitTime', value)}
                            />
                            <InteractiveStarRating
                                label="Staff Behavior"
                                value={ratings.staffBehavior}
                                onChange={(value) => handleRatingChange('staffBehavior', value)}
                            />
                            <InteractiveStarRating
                                label="Treatment Explanation"
                                value={ratings.treatmentExplanation}
                                onChange={(value) => handleRatingChange('treatmentExplanation', value)}
                            />
                            <InteractiveStarRating
                                label="Value for Money"
                                value={ratings.valueForMoney}
                                onChange={(value) => handleRatingChange('valueForMoney', value)}
                            />
                        </div>
                    </div>

                    {/* NPS Score */}
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <NPSSlider value={npsScore} onChange={setNpsScore} />
                    </div>

                    {/* Written Feedback */}
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Your Feedback
                        </h2>
                        <textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Tell us more about your experience... (optional)"
                            className="w-full h-32 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9] resize-none"
                        />
                    </div>

                    {/* Additional Questions */}
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <div className="space-y-4">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={wouldRecommend}
                                    onChange={(e) => setWouldRecommend(e.target.checked)}
                                    className="w-5 h-5 rounded border-gray-300 text-[#4A90D9] focus:ring-[#4A90D9]"
                                />
                                <span className="text-gray-700">
                                    I would recommend this clinic to friends and family
                                </span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={visitAgain}
                                    onChange={(e) => setVisitAgain(e.target.checked)}
                                    className="w-5 h-5 rounded border-gray-300 text-[#4A90D9] focus:ring-[#4A90D9]"
                                />
                                <span className="text-gray-700">
                                    I would visit this clinic again
                                </span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={publishConsent}
                                    onChange={(e) => setPublishConsent(e.target.checked)}
                                    className="w-5 h-5 rounded border-gray-300 text-[#4A90D9] focus:ring-[#4A90D9]"
                                />
                                <span className="text-gray-700">
                                    I consent to my feedback being published on the clinic website
                                </span>
                            </label>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-6 py-3 bg-[#4A90D9] text-white rounded-lg hover:bg-[#3A7BC9] disabled:opacity-50 flex items-center gap-2"
                        >
                            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            {submitting ? 'Submitting...' : 'Submit Feedback'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
