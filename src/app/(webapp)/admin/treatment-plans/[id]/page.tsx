'use client';

import { useState, useEffect, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    ArrowLeft,
    Loader2,
    AlertCircle,
    CheckCircle,
    Edit,
    Save,
    X,
    ChevronDown,
    ChevronUp,
    User,
    Calendar,
    Clock,
    DollarSign,
    FileCheck,
} from 'lucide-react';

interface Patient {
    _id: string;
    name: string;
    mobileNumber?: string;
    email?: string;
    dateOfBirth?: string;
    gender?: string;
}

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
    completedAt?: string;
}

interface TreatmentPlan {
    _id: string;
    planNumber: string;
    patientId: Patient;
    dentistId: { _id: string; name: string };
    name: string;
    description?: string;
    status: string;
    phases: Phase[];
    totalEstimatedCost: number;
    totalActualCost: number;
    consentGiven: boolean;
    consentGivenAt?: string;
    notes?: string;
    validUntil: string;
    createdAt: string;
    updatedAt: string;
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

// Valid status transitions for staff (matching backend)
const validTransitions: Record<string, string[]> = {
    draft: ['proposed', 'cancelled'],
    proposed: ['accepted', 'draft', 'cancelled'],
    accepted: ['in-progress', 'cancelled'],
    'in-progress': ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
};

export default function TreatmentPlanDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const router = useRouter();
    const searchParams = useSearchParams();
    const [plan, setPlan] = useState<TreatmentPlan | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [expandedPhases, setExpandedPhases] = useState<Set<number>>(new Set([0]));
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [newStatus, setNewStatus] = useState('');

    const isEditMode = searchParams.get('edit') === 'true';

    useEffect(() => {
        fetchPlan();
    }, [id]);

    // Auto-hide success message
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(null), 3000);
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

    const handleStatusChange = async () => {
        if (!newStatus || !plan) return;

        setUpdatingStatus(true);
        try {
            const response = await fetch(`/api/treatment-plans/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
            const data = await response.json();

            if (data.success) {
                setPlan(data.data);
                setSuccessMessage(`Status updated to ${statusLabels[newStatus]}`);
                setShowStatusModal(false);
                setNewStatus('');
            } else {
                setError(data.error || 'Failed to update status');
            }
        } catch (err) {
            setError('Failed to update status');
            console.error('Error updating status:', err);
        } finally {
            setUpdatingStatus(false);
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

    const getAvailableTransitions = () => {
        if (!plan) return [];
        return validTransitions[plan.status] || [];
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

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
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
                <div className="flex gap-2">
                    {isEditMode && ['draft', 'proposed'].includes(plan.status) ? (
                        <>
                            <button
                                onClick={() => router.push(`/admin/treatment-plans/${id}`)}
                                className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                                <X className="w-4 h-4" />
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    // TODO: Implement save functionality for edit mode
                                    setSuccessMessage('Edit functionality coming soon');
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90"
                            >
                                <Save className="w-4 h-4" />
                                Save Changes
                            </button>
                        </>
                    ) : (
                        <>
                            {getAvailableTransitions().length > 0 && (
                                <button
                                    onClick={() => setShowStatusModal(true)}
                                    className="flex items-center gap-2 px-4 py-2 border border-[#4A90D9] text-[#4A90D9] rounded-lg hover:bg-[#4A90D9]/10"
                                >
                                    Change Status
                                </button>
                            )}
                            {['draft', 'proposed'].includes(plan.status) && (
                                <button
                                    onClick={() => router.push(`/admin/treatment-plans/${id}?edit=true`)}
                                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90"
                                >
                                    <Edit className="w-4 h-4" />
                                    Edit Plan
                                </button>
                            )}
                        </>
                    )}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Patient</p>
                            <p className="font-medium text-gray-900">{plan.patientId?.name}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                            <DollarSign className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total Cost</p>
                            <p className="font-medium text-gray-900">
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
                            <p className="text-sm text-gray-500">Phases</p>
                            <p className="font-medium text-gray-900">{plan.phases?.length || 0} phases</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Valid Until</p>
                            <p className="font-medium text-gray-900">{formatDate(plan.validUntil)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Patient Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <p className="text-sm text-gray-500">Name</p>
                        <p className="font-medium text-gray-900">{plan.patientId?.name || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Mobile</p>
                        <p className="font-medium text-gray-900">{plan.patientId?.mobileNumber || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium text-gray-900">{plan.patientId?.email || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Dentist</p>
                        <p className="font-medium text-gray-900">Dr. {plan.dentistId?.name || 'N/A'}</p>
                    </div>
                </div>
            </div>

            {/* Consent Status */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Consent Status</h2>
                <div className="flex items-center gap-4">
                    <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center ${plan.consentGiven ? 'bg-green-100' : 'bg-gray-100'
                            }`}
                    >
                        <FileCheck
                            className={`w-6 h-6 ${plan.consentGiven ? 'text-green-600' : 'text-gray-400'
                                }`}
                        />
                    </div>
                    <div>
                        {plan.consentGiven ? (
                            <>
                                <p className="font-medium text-green-600">Consent Given</p>
                                <p className="text-sm text-gray-500">
                                    {plan.consentGivenAt && formatDateTime(plan.consentGivenAt)}
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="font-medium text-gray-600">Consent Pending</p>
                                <p className="text-sm text-gray-500">
                                    Patient has not yet consented to this treatment plan
                                </p>
                            </>
                        )}
                    </div>
                </div>
            </div>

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
                                                        Unit Price
                                                    </th>
                                                    <th className="px-4 py-2 text-right font-medium text-gray-700">
                                                        Discount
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
                                                            {treatment.toothNumbers?.length > 0 && (
                                                                <span className="text-gray-500 text-xs ml-2">
                                                                    (Teeth: {treatment.toothNumbers.join(', ')})
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3 text-center text-gray-600">
                                                            {treatment.quantity}
                                                        </td>
                                                        <td className="px-4 py-3 text-right text-gray-600">
                                                            {formatCurrency(treatment.unitPrice)}
                                                        </td>
                                                        <td className="px-4 py-3 text-right text-gray-600">
                                                            {treatment.discount > 0 ? formatCurrency(treatment.discount) : '-'}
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

            {/* Notes */}
            {plan.notes && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Notes</h2>
                    <p className="text-gray-600 whitespace-pre-wrap">{plan.notes}</p>
                </div>
            )}

            {/* Plan Metadata */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Plan Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                        <p className="text-gray-500">Created</p>
                        <p className="font-medium text-gray-900">{formatDateTime(plan.createdAt)}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Last Updated</p>
                        <p className="font-medium text-gray-900">{formatDateTime(plan.updatedAt)}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Valid Until</p>
                        <p className="font-medium text-gray-900">{formatDate(plan.validUntil)}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Total Estimated</p>
                        <p className="font-medium text-gray-900">{formatCurrency(plan.totalEstimatedCost)}</p>
                    </div>
                </div>
            </div>

            {/* Status Change Modal */}
            {showStatusModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Plan Status</h3>
                        <p className="text-gray-600 mb-4">
                            Current status: <span className="font-medium">{statusLabels[plan.status]}</span>
                        </p>
                        <div className="space-y-2 mb-6">
                            {getAvailableTransitions().map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setNewStatus(status)}
                                    className={`w-full p-3 rounded-lg border text-left transition-colors ${newStatus === status
                                        ? 'border-[#4A90D9] bg-[#4A90D9]/10 text-[#4A90D9]'
                                        : 'border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[status]}`}>
                                        {statusLabels[status]}
                                    </span>
                                </button>
                            ))}
                        </div>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => {
                                    setShowStatusModal(false);
                                    setNewStatus('');
                                }}
                                className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleStatusChange}
                                disabled={!newStatus || updatingStatus}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 disabled:opacity-50"
                            >
                                {updatingStatus && <Loader2 className="w-4 h-4 animate-spin" />}
                                Update Status
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
