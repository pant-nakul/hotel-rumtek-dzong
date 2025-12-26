'use client';

import { useState, useEffect, use, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    ArrowLeft,
    Loader2,
    AlertCircle,
    Check,
    Edit,
    Calendar,
    User,
    Stethoscope,
} from 'lucide-react';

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
    price?: number;
}

interface Appointment {
    _id: string;
    appointmentDateTime: string;
    treatmentType: string;
    status: string;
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
    appointmentId?: Appointment;
    prescriptions?: Prescription[];
    fee?: number;
    followUpRequired: boolean;
    followUpDate?: string;
    followUpNotes?: string;
    status: string;
    performedAt: string;
    createdAt: string;
    updatedAt: string;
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

export default function TreatmentRecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const searchParams = useSearchParams();
    const isEditMode = searchParams.get('edit') === 'true';

    const [record, setRecord] = useState<TreatmentRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [editing, setEditing] = useState(isEditMode);

    // Edit form data
    const [formData, setFormData] = useState({
        treatmentName: '',
        toothNumbers: '',
        surfaces: '',
        chiefComplaint: '',
        diagnosis: '',
        procedureNotes: '',
        materialsUsed: '',
        complications: '',
        fee: '',
        followUpRequired: false,
        followUpDate: '',
        followUpNotes: '',
        status: '',
        performedAt: '',
    });

    const fetchRecord = useCallback(async () => {
        try {
            const response = await fetch(`/api/treatment-records/${id}`);
            const data = await response.json();

            if (data.success) {
                setRecord(data.data);
                // Populate form data
                setFormData({
                    treatmentName: data.data.treatmentName || '',
                    toothNumbers: data.data.toothNumbers?.join(', ') || '',
                    surfaces: data.data.surfaces?.join(', ') || '',
                    chiefComplaint: data.data.procedure?.chiefComplaint || '',
                    diagnosis: data.data.procedure?.diagnosis || '',
                    procedureNotes: data.data.procedure?.procedureNotes || '',
                    materialsUsed: data.data.procedure?.materialsUsed?.join(', ') || '',
                    complications: data.data.procedure?.complications || '',
                    fee: data.data.fee?.toString() || '',
                    followUpRequired: data.data.followUpRequired || false,
                    followUpDate: data.data.followUpDate ? data.data.followUpDate.split('T')[0] : '',
                    followUpNotes: data.data.followUpNotes || '',
                    status: data.data.status || 'completed',
                    performedAt: data.data.performedAt ? data.data.performedAt.split('T')[0] : '',
                });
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

    const handleSave = async () => {
        setSaving(true);
        setError(null);

        try {
            const response = await fetch(`/api/treatment-records/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    treatmentName: formData.treatmentName,
                    toothNumbers: formData.toothNumbers ? formData.toothNumbers.split(',').map(t => t.trim()) : [],
                    surfaces: formData.surfaces ? formData.surfaces.split(',').map(s => s.trim()) : [],
                    procedure: {
                        chiefComplaint: formData.chiefComplaint,
                        diagnosis: formData.diagnosis,
                        procedureNotes: formData.procedureNotes,
                        materialsUsed: formData.materialsUsed ? formData.materialsUsed.split(',').map(m => m.trim()) : [],
                        complications: formData.complications,
                    },
                    fee: formData.fee ? parseFloat(formData.fee) : undefined,
                    followUpRequired: formData.followUpRequired,
                    followUpDate: formData.followUpDate || null,
                    followUpNotes: formData.followUpNotes,
                    status: formData.status,
                    performedAt: formData.performedAt,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setSuccess(true);
                setEditing(false);
                await fetchRecord();
                setTimeout(() => setSuccess(false), 3000);
            } else {
                setError(data.error || 'Failed to update treatment record');
            }
        } catch (err) {
            setError('Failed to update treatment record');
            console.error('Error updating treatment record:', err);
        } finally {
            setSaving(false);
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
                <p className="text-gray-600">Treatment record not found</p>
                <button
                    onClick={() => router.push('/admin/treatment-records')}
                    className="mt-4 text-[#4A90D9] hover:underline"
                >
                    Back to Treatment Records
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            <span className="font-mono text-[#4A90D9]">{record.recordNumber}</span>
                        </h1>
                        <p className="text-gray-600">{record.treatmentName}</p>
                    </div>
                </div>
                {record.status !== 'cancelled' && !editing && (
                    <button
                        onClick={() => setEditing(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 transition-opacity"
                    >
                        <Edit className="w-4 h-4" />
                        Edit
                    </button>
                )}
            </div>

            {/* Success Message */}
            {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500" />
                    <p className="text-green-700">Treatment record updated successfully!</p>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-700">{error}</p>
                </div>
            )}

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
                {/* Patient & Dentist Info */}
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <User className="w-5 h-5" />
                        Patient & Provider
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="text-sm text-gray-500">Patient</label>
                            <p className="font-medium">{record.patientId?.name || 'Unknown'}</p>
                            <p className="text-sm text-gray-500">{record.patientId?.mobileNumber}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">Performed By</label>
                            <p className="font-medium">{record.performedBy?.name || 'Unknown'}</p>
                        </div>
                    </div>
                </div>

                {/* Treatment Details */}
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Stethoscope className="w-5 h-5" />
                        Treatment Details
                    </h3>
                    {editing ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Name</label>
                                    <input
                                        type="text"
                                        value={formData.treatmentName}
                                        onChange={(e) => setFormData({ ...formData, treatmentName: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                    >
                                        <option value="completed">Completed</option>
                                        <option value="in-progress">In Progress</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tooth Numbers</label>
                                    <input
                                        type="text"
                                        value={formData.toothNumbers}
                                        onChange={(e) => setFormData({ ...formData, toothNumbers: e.target.value })}
                                        placeholder="e.g., 11, 12, 21"
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Performed</label>
                                    <input
                                        type="date"
                                        value={formData.performedAt}
                                        onChange={(e) => setFormData({ ...formData, performedAt: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-sm text-gray-500">Treatment Type</label>
                                <p className="font-medium">{record.treatmentTypeId?.name || record.treatmentName}</p>
                            </div>
                            <div>
                                <label className="text-sm text-gray-500">Date Performed</label>
                                <p className="font-medium">{formatDate(record.performedAt)}</p>
                            </div>
                            {record.toothNumbers.length > 0 && (
                                <div>
                                    <label className="text-sm text-gray-500">Tooth Numbers</label>
                                    <p className="font-medium">{record.toothNumbers.join(', ')}</p>
                                </div>
                            )}
                            {record.surfaces && record.surfaces.length > 0 && (
                                <div>
                                    <label className="text-sm text-gray-500">Surfaces</label>
                                    <p className="font-medium">{record.surfaces.join(', ')}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Procedure Details */}
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Procedure Details</h3>
                    {editing ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Chief Complaint</label>
                                    <textarea
                                        value={formData.chiefComplaint}
                                        onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
                                        rows={3}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                                    <textarea
                                        value={formData.diagnosis}
                                        onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                        rows={3}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Procedure Notes</label>
                                <textarea
                                    value={formData.procedureNotes}
                                    onChange={(e) => setFormData({ ...formData, procedureNotes: e.target.value })}
                                    rows={4}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Materials Used</label>
                                    <input
                                        type="text"
                                        value={formData.materialsUsed}
                                        onChange={(e) => setFormData({ ...formData, materialsUsed: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Complications</label>
                                    <input
                                        type="text"
                                        value={formData.complications}
                                        onChange={(e) => setFormData({ ...formData, complications: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm text-gray-500">Chief Complaint</label>
                                    <p className="font-medium">{record.procedure?.chiefComplaint || '-'}</p>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-500">Diagnosis</label>
                                    <p className="font-medium">{record.procedure?.diagnosis || '-'}</p>
                                </div>
                            </div>
                            {record.procedure?.procedureNotes && (
                                <div>
                                    <label className="text-sm text-gray-500">Procedure Notes</label>
                                    <p className="font-medium whitespace-pre-wrap">{record.procedure.procedureNotes}</p>
                                </div>
                            )}
                            {record.procedure?.materialsUsed && record.procedure.materialsUsed.length > 0 && (
                                <div>
                                    <label className="text-sm text-gray-500">Materials Used</label>
                                    <p className="font-medium">{record.procedure.materialsUsed.join(', ')}</p>
                                </div>
                            )}
                            {record.procedure?.complications && (
                                <div>
                                    <label className="text-sm text-gray-500">Complications</label>
                                    <p className="font-medium text-red-600">{record.procedure.complications}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Fee & Follow-up */}
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Fee & Follow-up
                    </h3>
                    {editing ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Fee (₹)</label>
                                    <input
                                        type="number"
                                        value={formData.fee}
                                        onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                    />
                                </div>
                                <div className="flex items-center gap-2 pt-6">
                                    <input
                                        type="checkbox"
                                        id="followUpRequired"
                                        checked={formData.followUpRequired}
                                        onChange={(e) => setFormData({ ...formData, followUpRequired: e.target.checked })}
                                        className="w-4 h-4 text-[#4A90D9] border-gray-300 rounded focus:ring-[#4A90D9]"
                                    />
                                    <label htmlFor="followUpRequired" className="text-sm font-medium text-gray-700">
                                        Follow-up Required
                                    </label>
                                </div>
                            </div>
                            {formData.followUpRequired && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Date</label>
                                        <input
                                            type="date"
                                            value={formData.followUpDate}
                                            onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Notes</label>
                                        <input
                                            type="text"
                                            value={formData.followUpNotes}
                                            onChange={(e) => setFormData({ ...formData, followUpNotes: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-sm text-gray-500">Fee</label>
                                <p className="font-medium">{record.fee ? formatCurrency(record.fee) : '-'}</p>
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
                    )}
                </div>

                {/* Linked Records */}
                {(record.appointmentId || (record.prescriptions && record.prescriptions.length > 0)) && (
                    <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Linked Records</h3>
                        <div className="space-y-3">
                            {record.appointmentId && (
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="font-medium">Appointment</p>
                                        <p className="text-sm text-gray-500">
                                            {formatDateTime(record.appointmentId.appointmentDateTime)} - {record.appointmentId.treatmentType}
                                        </p>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${record.appointmentId.status === 'Completed'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-gray-100 text-gray-700'
                                        }`}>
                                        {record.appointmentId.status}
                                    </span>
                                </div>
                            )}
                            {record.prescriptions && record.prescriptions.map((rx) => (
                                <div key={rx._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="font-medium font-mono text-sm">{rx.prescriptionNumber}</p>
                                        <p className="text-sm text-gray-500">{rx.diagnosis}</p>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${rx.status === 'active'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-gray-100 text-gray-700'
                                        }`}>
                                        {rx.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Timestamps */}
                <div className="p-6 bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500">
                        <div>Created: {formatDateTime(record.createdAt)}</div>
                        <div>Last Updated: {formatDateTime(record.updatedAt)}</div>
                    </div>
                </div>
            </div>

            {/* Edit Actions */}
            {editing && (
                <div className="flex justify-end gap-3">
                    <button
                        onClick={() => {
                            setEditing(false);
                            // Reset form data
                            if (record) {
                                setFormData({
                                    treatmentName: record.treatmentName || '',
                                    toothNumbers: record.toothNumbers?.join(', ') || '',
                                    surfaces: record.surfaces?.join(', ') || '',
                                    chiefComplaint: record.procedure?.chiefComplaint || '',
                                    diagnosis: record.procedure?.diagnosis || '',
                                    procedureNotes: record.procedure?.procedureNotes || '',
                                    materialsUsed: record.procedure?.materialsUsed?.join(', ') || '',
                                    complications: record.procedure?.complications || '',
                                    fee: record.fee?.toString() || '',
                                    followUpRequired: record.followUpRequired || false,
                                    followUpDate: record.followUpDate ? record.followUpDate.split('T')[0] : '',
                                    followUpNotes: record.followUpNotes || '',
                                    status: record.status || 'completed',
                                    performedAt: record.performedAt ? record.performedAt.split('T')[0] : '',
                                });
                            }
                        }}
                        className="px-6 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                    >
                        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            )}
        </div>
    );
}
