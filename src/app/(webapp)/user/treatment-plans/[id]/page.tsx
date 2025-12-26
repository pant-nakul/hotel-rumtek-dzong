'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Loader2,
    AlertCircle,
    CheckCircle,
    ChevronDown,
    ChevronUp,
    User,
    Calendar,
    Clock,
    DollarSign,
    FileCheck,
    Check,
} from 'lucide-react';

interface PhaseTreatment {
    treatmentTypeId: { _id: string; name: string; price: number } | string;
    treatmentName: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    totalPrice: number;
    toothNumbers: string[];
}

interface Phase {
    _id?: string;
    name: string;
    description?: string;
    order: number;
    status: string;
    treatments: PhaseTreatment[];
    estimatedDuration: number;
}

interface TreatmentPlan {
    _id: string;
    planNumber: string;
    patientId: { _id: string; name: string };
    dentistId: { _id: string; name: string };
    name: string;
    description?: string;
    status: string;
    phases: Phase[];
    totalEstimatedCost: number;
    consentGiven: boolean;
    consentGivenAt?: string;
    notes?: string;
    validUntil: string;
    createdAt: string;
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

const phaseStatusColors: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-600',
    'in-progress': 'bg-blue-100 text-blue-600',
    completed: 'bg-green-100 text-green-600',
    skipped: 'bg-orange-100 text-orange-600',
};

export default function UserTreatmentPlanDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const router = useRouter();
    const [plan, setPlan] = useState<TreatmentPlan | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [expandedPhases, setExpandedPhases] = useState<Set<number>>(new Set([0]));

    // Consent state
    const [consentChecked, setConsentChecked] = useState(false);
    const [givingConsent, setGivingConsent] = useState(false);

    useEffect(() => {
        fetchPlan();
    }, [id]);

    // Auto-hide success message
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

    const fetchPlan = async () => {
        try {
            const response = await fetch(`/api/treatment-plans/${id}`);
            const data = await response.json();

            if (data.success) {
                setPlan(data.data);
            } else {
                setError(data.error || 'Failed to fetch treatment plan');
            }
        } catch (err) {
            setError('Failed to fetch treatment plan');
            console.error('Error fetching treatment plan:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleGiveConsent = async () => {
        if (!consentChecked || !plan) return;

        setGivingConsent(true);
        setError(null);

        try {
            const response = await fetch(`/api/treatment-plans/${id}/consent`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });
            const data = await response.json();

            if (data.success) {
                setPlan(data.data);
                setSuccessMessage('Consent given successfully! Your treatment plan is now accepted.');
                setConsentChecked(false);
            } else {
                setError(data.error || 'Failed to give consent');
            }
        } catch (err) {
            setError('Failed to give consent');
            console.error('Error giving consent:', err);
        } finally {
            setGivingConsent(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const togglePhase = (index: number) => {
        const newExpanded = new Set(expandedPhases);
        if (newExpanded.has(index)) {
            newExpanded.delete(index);
        } else {
            newExpanded.add(index);
        }
        setExpandedPhases(newExpanded);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#4A90D9]" />
            </div>
        );
    }

    if (error && !plan) {
        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-700">{error}</p>
                </div>
                <button
                    onClick={() => router.back()}
                    className="mt-4 text-[#4A90D9] hover:underline"
                >
                    Go back
                </button>
            </div>
        );
    }

    if (!plan) return null;

    const canGiveConsent = plan.status === 'proposed' && !plan.consentGiven;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-start gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors mt-1"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-gray-900">{plan.planNumber}</h1>
                        <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[plan.status]}`}
                        >
                            {statusLabels[plan.status]}
                        </span>
                    </div>
                    <p className="text-gray-600">{plan.name}</p>
                </div>
            </div>

            {/* Messages */}
            {successMessage && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <p className="text-green-700">{successMessage}</p>
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Dentist</p>
                            <p className="font-medium text-gray-900 text-sm">Dr. {plan.dentistId?.name}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                            <DollarSign className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Total Cost</p>
                            <p className="font-medium text-gray-900 text-sm">
                                {formatCurrency(plan.totalEstimatedCost)}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Phases</p>
                            <p className="font-medium text-gray-900 text-sm">{plan.phases?.length} phases</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Valid Until</p>
                            <p className="font-medium text-gray-900 text-sm">{formatDate(plan.validUntil)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Consent Section */}
            {canGiveConsent && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Consent Required</h2>
                    <p className="text-gray-600 mb-4">
                        Please review the treatment plan carefully. By giving consent, you agree to proceed
                        with the proposed treatments as outlined below.
                    </p>
                    <div className="flex items-start gap-3 mb-4">
                        <input
                            type="checkbox"
                            id="consent-checkbox"
                            checked={consentChecked}
                            onChange={(e) => setConsentChecked(e.target.checked)}
                            className="mt-1 w-5 h-5 text-[#4A90D9] rounded focus:ring-[#4A90D9]"
                        />
                        <label htmlFor="consent-checkbox" className="text-gray-700">
                            I have read and understood the treatment plan. I consent to proceed with the
                            proposed treatments and understand the estimated costs involved.
                        </label>
                    </div>
                    <button
                        onClick={handleGiveConsent}
                        disabled={!consentChecked || givingConsent}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 disabled:opacity-50"
                    >
                        {givingConsent ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Check className="w-5 h-5" />
                        )}
                        Give Consent
                    </button>
                </div>
            )}

            {/* Consent Status (if already given) */}
            {plan.consentGiven && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                            <FileCheck className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                            <p className="font-medium text-green-600">Consent Given</p>
                            <p className="text-sm text-gray-500">
                                You consented to this treatment plan on{' '}
                                {plan.consentGivenAt && formatDateTime(plan.consentGivenAt)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Description */}
            {plan.description && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-2">Description</h2>
                    <p className="text-gray-600">{plan.description}</p>
                </div>
            )}

            {/* Treatment Phases */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Treatment Phases</h2>
                <div className="space-y-4">
                    {plan.phases?.map((phase, index) => (
                        <div key={phase._id || index} className="border border-gray-200 rounded-lg overflow-hidden">
                            {/* Phase Header */}
                            <div
                                className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer"
                                onClick={() => togglePhase(index)}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 rounded-full bg-[#4A90D9] text-white flex items-center justify-center text-sm font-medium">
                                        {phase.order || index + 1}
                                    </span>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium text-gray-900">{phase.name}</p>
                                            <span
                                                className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${phaseStatusColors[phase.status] || 'bg-gray-100 text-gray-600'
                                                    }`}
                                            >
                                                {phase.status.charAt(0).toUpperCase() + phase.status.slice(1)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            {phase.treatments.length} treatment(s) • Est. {phase.estimatedDuration} days
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <p className="font-medium text-gray-900">
                                        {formatCurrency(
                                            phase.treatments.reduce((t, tr) => t + tr.totalPrice, 0)
                                        )}
                                    </p>
                                    {expandedPhases.has(index) ? (
                                        <ChevronUp className="w-5 h-5 text-gray-400" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5 text-gray-400" />
                                    )}
                                </div>
                            </div>

                            {/* Phase Content */}
                            {expandedPhases.has(index) && (
                                <div className="p-4">
                                    {phase.description && (
                                        <p className="text-gray-600 mb-4">{phase.description}</p>
                                    )}
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-2 text-left font-medium text-gray-700">
                                                        Treatment
                                                    </th>
                                                    <th className="px-4 py-2 text-center font-medium text-gray-700">
                                                        Qty
                                                    </th>
                                                    <th className="px-4 py-2 text-right font-medium text-gray-700">
                                                        Price
                                                    </th>
                                                    <th className="px-4 py-2 text-right font-medium text-gray-700">
                                                        Total
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {phase.treatments.map((treatment, tIndex) => (
                                                    <tr key={tIndex}>
                                                        <td className="px-4 py-3 text-gray-900">
                                                            {treatment.treatmentName}
                                                        </td>
                                                        <td className="px-4 py-3 text-center text-gray-600">
                                                            {treatment.quantity}
                                                        </td>
                                                        <td className="px-4 py-3 text-right text-gray-600">
                                                            {formatCurrency(treatment.unitPrice)}
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-medium text-gray-900">
                                                            {formatCurrency(treatment.totalPrice)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Cost Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Cost Summary</h2>
                <div className="space-y-2">
                    {plan.phases?.map((phase, index) => (
                        <div key={index} className="flex justify-between text-sm">
                            <span className="text-gray-600">{phase.name}</span>
                            <span className="font-medium text-gray-900">
                                {formatCurrency(phase.treatments.reduce((t, tr) => t + tr.totalPrice, 0))}
                            </span>
                        </div>
                    ))}
                    <div className="border-t border-gray-200 pt-2 mt-2">
                        <div className="flex justify-between">
                            <span className="font-medium text-gray-900">Total Estimated Cost</span>
                            <span className="font-bold text-xl text-[#4A90D9]">
                                {formatCurrency(plan.totalEstimatedCost)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notes */}
            {plan.notes && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-2">Notes from Dentist</h2>
                    <p className="text-gray-600 whitespace-pre-wrap">{plan.notes}</p>
                </div>
            )}
        </div>
    );
}
