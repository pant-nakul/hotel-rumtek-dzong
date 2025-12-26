'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Loader2,
    AlertCircle,
    Check,
    Search,
} from 'lucide-react';

interface Patient {
    _id: string;
    name: string;
    mobileNumber?: string;
}

interface TreatmentType {
    _id: string;
    name: string;
    price: number;
}

export default function NewTreatmentRecordPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    // Patient search
    const [patients, setPatients] = useState<Patient[]>([]);
    const [patientSearch, setPatientSearch] = useState('');
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [showPatientDropdown, setShowPatientDropdown] = useState(false);
    const [loadingPatients, setLoadingPatients] = useState(false);

    // Treatment types
    const [treatmentTypes, setTreatmentTypes] = useState<TreatmentType[]>([]);
    const [loadingTreatmentTypes, setLoadingTreatmentTypes] = useState(true);

    // Form data
    const [formData, setFormData] = useState({
        treatmentTypeId: '',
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
        status: 'completed',
        performedAt: new Date().toISOString().split('T')[0],
    });

    // Fetch patients based on search
    useEffect(() => {
        const fetchPatients = async () => {
            if (patientSearch.length < 2) {
                setPatients([]);
                return;
            }
            setLoadingPatients(true);
            try {
                const response = await fetch(`/api/users?search=${encodeURIComponent(patientSearch)}&role=USER&limit=10`);
                const data = await response.json();
                if (data.success) {
                    setPatients(data.data);
                }
            } catch (err) {
                console.error('Error fetching patients:', err);
            } finally {
                setLoadingPatients(false);
            }
        };

        const timer = setTimeout(fetchPatients, 300);
        return () => clearTimeout(timer);
    }, [patientSearch]);

    // Fetch treatment types
    useEffect(() => {
        const fetchTreatmentTypes = async () => {
            try {
                const response = await fetch('/api/treatment-types?isActive=true');
                const data = await response.json();
                if (data.success) {
                    setTreatmentTypes(data.data);
                }
            } catch (err) {
                console.error('Error fetching treatment types:', err);
            } finally {
                setLoadingTreatmentTypes(false);
            }
        };
        fetchTreatmentTypes();
    }, []);

    // Handle treatment type selection
    const handleTreatmentTypeChange = (typeId: string) => {
        const selectedType = treatmentTypes.find(t => t._id === typeId);
        setFormData(prev => ({
            ...prev,
            treatmentTypeId: typeId,
            treatmentName: selectedType?.name || prev.treatmentName,
            fee: selectedType?.price?.toString() || prev.fee,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Validation
        if (!selectedPatient) {
            setError('Please select a patient');
            setLoading(false);
            return;
        }

        if (!formData.treatmentName) {
            setError('Treatment name is required');
            setLoading(false);
            return;
        }

        if (!formData.chiefComplaint) {
            setError('Chief complaint is required');
            setLoading(false);
            return;
        }

        if (!formData.diagnosis) {
            setError('Diagnosis is required');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/treatment-records', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    patientId: selectedPatient._id,
                    treatmentTypeId: formData.treatmentTypeId || undefined,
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
                    followUpDate: formData.followUpDate || undefined,
                    followUpNotes: formData.followUpNotes || undefined,
                    status: formData.status,
                    performedAt: formData.performedAt,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/admin/treatment-records');
                }, 1500);
            } else {
                setError(data.error || 'Failed to create treatment record');
            }
        } catch (err) {
            setError('Failed to create treatment record');
            console.error('Error creating treatment record:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">New Treatment Record</h1>
                    <p className="text-gray-600">Create a new treatment record for a patient</p>
                </div>
            </div>

            {/* Success Message */}
            {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500" />
                    <p className="text-green-700">Treatment record created successfully! Redirecting...</p>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
                {/* Patient Selection */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Patient Information</h3>

                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Patient <span className="text-red-500">*</span>
                        </label>
                        {selectedPatient ? (
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                                <div>
                                    <p className="font-medium">{selectedPatient.name}</p>
                                    <p className="text-sm text-gray-500">{selectedPatient.mobileNumber}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedPatient(null);
                                        setPatientSearch('');
                                    }}
                                    className="text-sm text-[#4A90D9] hover:underline"
                                >
                                    Change
                                </button>
                            </div>
                        ) : (
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={patientSearch}
                                    onChange={(e) => {
                                        setPatientSearch(e.target.value);
                                        setShowPatientDropdown(true);
                                    }}
                                    onFocus={() => setShowPatientDropdown(true)}
                                    placeholder="Search patient by name or phone..."
                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                />
                                {showPatientDropdown && patientSearch.length >= 2 && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                        {loadingPatients ? (
                                            <div className="p-3 flex items-center justify-center">
                                                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                                            </div>
                                        ) : patients.length === 0 ? (
                                            <div className="p-3 text-gray-500 text-center">No patients found</div>
                                        ) : (
                                            patients.map((patient) => (
                                                <button
                                                    key={patient._id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedPatient(patient);
                                                        setShowPatientDropdown(false);
                                                        setPatientSearch('');
                                                    }}
                                                    className="w-full text-left px-4 py-2 hover:bg-gray-50 border-b last:border-b-0"
                                                >
                                                    <p className="font-medium">{patient.name}</p>
                                                    <p className="text-sm text-gray-500">{patient.mobileNumber}</p>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Treatment Details */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Treatment Details</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Treatment Type
                            </label>
                            <select
                                value={formData.treatmentTypeId}
                                onChange={(e) => handleTreatmentTypeChange(e.target.value)}
                                disabled={loadingTreatmentTypes}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            >
                                <option value="">Select treatment type</option>
                                {treatmentTypes.map((type) => (
                                    <option key={type._id} value={type._id}>
                                        {type.name} - ₹{type.price}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Treatment Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.treatmentName}
                                onChange={(e) => setFormData({ ...formData, treatmentName: e.target.value })}
                                placeholder="e.g., Root Canal Treatment"
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tooth Numbers
                            </label>
                            <input
                                type="text"
                                value={formData.toothNumbers}
                                onChange={(e) => setFormData({ ...formData, toothNumbers: e.target.value })}
                                placeholder="e.g., 11, 12, 21 (comma separated)"
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Surfaces
                            </label>
                            <input
                                type="text"
                                value={formData.surfaces}
                                onChange={(e) => setFormData({ ...formData, surfaces: e.target.value })}
                                placeholder="e.g., M, D, O (comma separated)"
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Date Performed
                            </label>
                            <input
                                type="date"
                                value={formData.performedAt}
                                onChange={(e) => setFormData({ ...formData, performedAt: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status
                            </label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            >
                                <option value="completed">Completed</option>
                                <option value="in-progress">In Progress</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Procedure Details */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Procedure Details</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Chief Complaint <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={formData.chiefComplaint}
                                onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
                                placeholder="Patient's main complaint..."
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Diagnosis <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={formData.diagnosis}
                                onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                placeholder="Clinical diagnosis..."
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Procedure Notes
                        </label>
                        <textarea
                            value={formData.procedureNotes}
                            onChange={(e) => setFormData({ ...formData, procedureNotes: e.target.value })}
                            placeholder="Detailed procedure notes..."
                            rows={4}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Materials Used
                            </label>
                            <input
                                type="text"
                                value={formData.materialsUsed}
                                onChange={(e) => setFormData({ ...formData, materialsUsed: e.target.value })}
                                placeholder="e.g., Composite, GIC (comma separated)"
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Complications (if any)
                            </label>
                            <input
                                type="text"
                                value={formData.complications}
                                onChange={(e) => setFormData({ ...formData, complications: e.target.value })}
                                placeholder="Any complications during procedure..."
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>
                    </div>
                </div>

                {/* Fee & Follow-up */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Fee & Follow-up</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Fee (₹)
                            </label>
                            <input
                                type="number"
                                value={formData.fee}
                                onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                                placeholder="0"
                                min="0"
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Follow-up Date
                                </label>
                                <input
                                    type="date"
                                    value={formData.followUpDate}
                                    onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Follow-up Notes
                                </label>
                                <input
                                    type="text"
                                    value={formData.followUpNotes}
                                    onChange={(e) => setFormData({ ...formData, followUpNotes: e.target.value })}
                                    placeholder="Notes for follow-up visit..."
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Submit Button */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-6 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading || success}
                        className="px-6 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                    >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {loading ? 'Creating...' : 'Create Record'}
                    </button>
                </div>
            </form>
        </div>
    );
}
