'use client';

import { useState, useEffect, use, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Loader2,
    AlertCircle,
    Calendar,
    User,
    Stethoscope,
} from 'lucide-react';

interface Patient {
    _id: string;
    name: string;
    mobileNumber?: string;
}

interface Dentist {
    _id: string;
    name: string;
}

interface TreatmentType {
    _id: string;
    name: string;
}

interface Prescription {
    _id: string;
    prescriptionNumber: string;
    diagnosis: string;
    status: string;
}

interface TreatmentRecord {
    _id: string;
    recordNumber: string;
    patientId: Patient;
    performedBy: Dentist;
    treatmentTypeId?: TreatmentType;
    treatmentName: string;
    toothNumbers: string[];
    surfaces: string[];
    procedure: {
        chiefComplaint: string;
        diagnosis: string;
        procedureNotes: string;
        materialsUsed: string[];
        complications: string;
    };
    prescriptions?: Prescription[];
    fee?: number;
    followUpRequired: boolean;
    followUpDate?: string;
    followUpNotes?: string;
    status: string;
    performedAt: string;
    createdAt: string;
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

export default function UserTreatmentRecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [record, setRecord] = useState<TreatmentRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRecord = useCallback(async () => {
        try {
            const response = await fetch(`/api/treatment-records/${id}`);
            const data = await response.json();

            if (data.success) {
                setRecord(data.data);
            } else {
                setError(data.error || 'Failed to fetch treatment record');
            }
        } catch (err) {
            setError('Failed to fetch treatment record');
            console.error('Error fetching treatment record:', err);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchRecord();
    }, [fetchRecord]);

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

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#4A90D9]" />
            </div>
        );
    }

    if (!record) {
        return (
            <div className="text-center py-12">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <p className="text-gray-600">{error || 'Treatment record not found'}</p>
                <button
                    onClick={() => router.push('/user/treatment-records')}
                    className="mt-4 text-[#4A90D9] hover:underline"
                >
                    Back to Treatment History
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{record.treatmentName}</h1>
                    <p className="text-gray-600 font-mono text-sm">{record.recordNumber}</p>
                </div>
            </div>

            {/* Status Badge */}
            <div>
                <span
                    className={`inline-flex px-3 py-1.5 rounded-full text-sm font-medium ${statusColors[record.status] || 'bg-gray-100 text-gray-700'}`}
                >
                    {statusLabels[record.status] || record.status}
                </span>
            </div>

            {/* Content */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y">
                {/* Provider Info */}
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <User className="w-5 h-5" />
                        Treatment Provider
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-500">Doctor</label>
                            <p className="font-medium">{record.performedBy?.name || 'Unknown'}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">Date Performed</label>
                            <p className="font-medium">{formatDate(record.performedAt)}</p>
                        </div>
                    </div>
                </div>

                {/* Treatment Details */}
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Stethoscope className="w-5 h-5" />
                        Treatment Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-500">Treatment Type</label>
                            <p className="font-medium">{record.treatmentTypeId?.name || record.treatmentName}</p>
                        </div>
                        {record.toothNumbers.length > 0 && (
                            <div>
                                <label className="text-sm text-gray-500">Teeth Treated</label>
                                <p className="font-medium">{record.toothNumbers.join(', ')}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Procedure Details */}
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Clinical Notes</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm text-gray-500">Chief Complaint</label>
                            <p className="font-medium">{record.procedure?.chiefComplaint || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">Diagnosis</label>
                            <p className="font-medium">{record.procedure?.diagnosis || '-'}</p>
                        </div>
                        {record.procedure?.procedureNotes && (
                            <div>
                                <label className="text-sm text-gray-500">Procedure Notes</label>
                                <p className="font-medium whitespace-pre-wrap">{record.procedure.procedureNotes}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Fee & Follow-up */}
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Fee & Follow-up
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-500">Fee</label>
                            <p className="font-medium text-lg">{record.fee ? formatCurrency(record.fee) : '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">Follow-up Required</label>
                            <p className="font-medium">{record.followUpRequired ? 'Yes' : 'No'}</p>
                        </div>
                        {record.followUpRequired && record.followUpDate && (
                            <div>
                                <label className="text-sm text-gray-500">Follow-up Date</label>
                                <p className="font-medium">{formatDate(record.followUpDate)}</p>
                            </div>
                        )}
                        {record.followUpNotes && (
                            <div>
                                <label className="text-sm text-gray-500">Follow-up Notes</label>
                                <p className="font-medium">{record.followUpNotes}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Related Prescriptions */}
                {record.prescriptions && record.prescriptions.length > 0 && (
                    <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Prescriptions</h3>
                        <div className="space-y-2">
                            {record.prescriptions.map((rx) => (
                                <div
                                    key={rx._id}
                                    onClick={() => router.push(`/user/prescriptions?id=${rx._id}`)}
                                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                                >
                                    <div>
                                        <p className="font-medium font-mono text-sm">{rx.prescriptionNumber}</p>
                                        <p className="text-sm text-gray-500">{rx.diagnosis}</p>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${rx.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                        {rx.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Back Button */}
            <div className="flex justify-center">
                <button
                    onClick={() => router.push('/user/treatment-records')}
                    className="px-6 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    Back to Treatment History
                </button>
            </div>
        </div>
    );
}
