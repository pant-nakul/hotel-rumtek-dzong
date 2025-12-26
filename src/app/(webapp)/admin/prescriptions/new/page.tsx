'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Plus,
    Trash2,
    Loader2,
    AlertCircle,
    CheckCircle,
} from 'lucide-react';

interface Patient {
    _id: string;
    name: string;
    mobileNumber: string;
    email?: string;
    dateOfBirth?: string;
    gender?: string;
    address?: string;
}

// Calculate age from date of birth
const calculateAge = (dateOfBirth: string): string => {
    if (!dateOfBirth) return '';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return `${age} yrs`;
};

interface Medication {
    medicationName: string;
    genericName: string;
    brandName: string;
    dosage: string;
    dosageForm: string;
    frequency: string;
    timing: string;
    duration: string;
    quantity: number;
    specialInstructions: string;
}

const dosageFormOptions = [
    { value: 'tablet', label: 'Tablet' },
    { value: 'capsule', label: 'Capsule' },
    { value: 'syrup', label: 'Syrup' },
    { value: 'injection', label: 'Injection' },
    { value: 'cream', label: 'Cream' },
    { value: 'gel', label: 'Gel' },
    { value: 'drops', label: 'Drops' },
    { value: 'ointment', label: 'Ointment' },
    { value: 'mouthwash', label: 'Mouthwash' },
    { value: 'other', label: 'Other' },
];

const timingOptions = [
    { value: 'before_food', label: 'Before Food' },
    { value: 'after_food', label: 'After Food' },
    { value: 'with_food', label: 'With Food' },
    { value: 'empty_stomach', label: 'Empty Stomach' },
    { value: 'any', label: 'Any Time' },
];

const frequencyOptions = [
    '1-0-0',
    '0-1-0',
    '0-0-1',
    '1-0-1',
    '1-1-0',
    '0-1-1',
    '1-1-1',
    '1-1-1-1',
    'Once daily',
    'Twice daily',
    'Three times daily',
    'Four times daily',
    'Every 4 hours',
    'Every 6 hours',
    'Every 8 hours',
    'Every 12 hours',
    'As needed',
    'At bedtime',
];

const emptyMedication: Medication = {
    medicationName: '',
    genericName: '',
    brandName: '',
    dosage: '',
    dosageForm: 'tablet',
    frequency: '1-0-1',
    timing: 'after_food',
    duration: '5 days',
    quantity: 10,
    specialInstructions: '',
};

export default function NewPrescriptionPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    // Patient search
    const [patients, setPatients] = useState<Patient[]>([]);
    const [patientSearch, setPatientSearch] = useState('');
    const [searchingPatients, setSearchingPatients] = useState(false);
    const [showPatientDropdown, setShowPatientDropdown] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

    // Form data
    const [diagnosis, setDiagnosis] = useState('');
    const [medications, setMedications] = useState<Medication[]>([{ ...emptyMedication }]);
    const [instructions, setInstructions] = useState('');
    const [dietaryAdvice, setDietaryAdvice] = useState('');
    const [warnings, setWarnings] = useState('');
    const [validUntil, setValidUntil] = useState(() => {
        const date = new Date();
        date.setDate(date.getDate() + 30);
        return date.toISOString().split('T')[0];
    });

    // Search patients
    useEffect(() => {
        const searchPatients = async () => {
            if (patientSearch.length < 2) {
                setPatients([]);
                return;
            }

            setSearchingPatients(true);
            try {
                const response = await fetch(`/api/users?role=USER&search=${encodeURIComponent(patientSearch)}&limit=10`);
                const data = await response.json();
                if (data.success) {
                    setPatients(data.data || []);
                }
            } catch (err) {
                console.error('Error searching patients:', err);
            } finally {
                setSearchingPatients(false);
            }
        };

        const timer = setTimeout(searchPatients, 300);
        return () => clearTimeout(timer);
    }, [patientSearch]);

    const handleAddMedication = () => {
        setMedications([...medications, { ...emptyMedication }]);
    };

    const handleRemoveMedication = (index: number) => {
        if (medications.length > 1) {
            setMedications(medications.filter((_, i) => i !== index));
        }
    };

    const handleMedicationChange = (
        index: number,
        field: keyof Medication,
        value: string | number
    ) => {
        const updated = [...medications];
        updated[index] = { ...updated[index], [field]: value };
        setMedications(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        // Validation
        if (!selectedPatient) {
            setError('Please select a patient');
            setLoading(false);
            return;
        }

        if (!diagnosis.trim()) {
            setError('Diagnosis is required');
            setLoading(false);
            return;
        }

        for (let i = 0; i < medications.length; i++) {
            const med = medications[i];
            if (!med.medicationName.trim()) {
                setError(`Medication ${i + 1}: Name is required`);
                setLoading(false);
                return;
            }
            if (!med.dosage.trim()) {
                setError(`Medication ${i + 1}: Dosage is required`);
                setLoading(false);
                return;
            }
        }

        try {
            const response = await fetch('/api/prescriptions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    patientId: selectedPatient._id,
                    diagnosis,
                    medications,
                    instructions,
                    dietaryAdvice,
                    warnings,
                    validUntil,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/admin/prescriptions');
                }, 1500);
            } else {
                setError(data.error || 'Failed to create prescription');
            }
        } catch (err) {
            setError('Failed to create prescription');
            console.error('Error creating prescription:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">New Prescription</h1>
                    <p className="text-gray-600">Create a new prescription for a patient</p>
                </div>
            </div>

            {/* Success Message */}
            {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <p className="text-green-700">Prescription created successfully! Redirecting...</p>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Patient Selection */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient Details</h2>
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Select Patient *
                        </label>
                        {selectedPatient ? (
                            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <p className="font-semibold text-gray-900 text-lg">{selectedPatient.name}</p>
                                        <p className="text-sm text-gray-600">{selectedPatient.mobileNumber}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedPatient(null);
                                            setPatientSearch('');
                                        }}
                                        className="text-[#4A90D9] hover:text-[#3a7bc8] text-sm font-medium"
                                    >
                                        Change
                                    </button>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                    {selectedPatient.dateOfBirth && (
                                        <div className="bg-white rounded-lg p-2 border border-blue-100">
                                            <span className="text-gray-500 block text-xs">Age</span>
                                            <span className="font-medium text-gray-900">{calculateAge(selectedPatient.dateOfBirth)}</span>
                                        </div>
                                    )}
                                    {selectedPatient.gender && (
                                        <div className="bg-white rounded-lg p-2 border border-blue-100">
                                            <span className="text-gray-500 block text-xs">Gender</span>
                                            <span className="font-medium text-gray-900">{selectedPatient.gender}</span>
                                        </div>
                                    )}
                                    {selectedPatient.email && (
                                        <div className="bg-white rounded-lg p-2 border border-blue-100">
                                            <span className="text-gray-500 block text-xs">Email</span>
                                            <span className="font-medium text-gray-900 text-xs">{selectedPatient.email}</span>
                                        </div>
                                    )}
                                    {selectedPatient.address && (
                                        <div className="bg-white rounded-lg p-2 border border-blue-100 col-span-2">
                                            <span className="text-gray-500 block text-xs">Address</span>
                                            <span className="font-medium text-gray-900 text-xs">{selectedPatient.address}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search by name or mobile number..."
                                    value={patientSearch}
                                    onChange={(e) => {
                                        setPatientSearch(e.target.value);
                                        setShowPatientDropdown(true);
                                    }}
                                    onFocus={() => setShowPatientDropdown(true)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                />
                                {searchingPatients && (
                                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 animate-spin text-gray-400" />
                                )}
                                {showPatientDropdown && patients.length > 0 && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
                                        {patients.map((patient) => (
                                            <button
                                                key={patient._id}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedPatient(patient);
                                                    setShowPatientDropdown(false);
                                                    setPatientSearch('');
                                                }}
                                                className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-0"
                                            >
                                                <p className="font-medium text-gray-900">{patient.name}</p>
                                                <p className="text-sm text-gray-500">{patient.mobileNumber}</p>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Diagnosis */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Diagnosis</h2>
                    <textarea
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                        placeholder="Enter diagnosis..."
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                        required
                    />
                </div>

                {/* Medications */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-900">Medications</h2>
                        <button
                            type="button"
                            onClick={handleAddMedication}
                            className="flex items-center gap-2 text-[#4A90D9] hover:text-[#3a7bc8]"
                        >
                            <Plus className="w-5 h-5" />
                            Add Medication
                        </button>
                    </div>

                    <div className="space-y-6">
                        {medications.map((med, index) => (
                            <div
                                key={index}
                                className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-medium text-gray-900">
                                        Medication {index + 1}
                                    </h3>
                                    {medications.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveMedication(index)}
                                            className="p-1 text-red-500 hover:text-red-700"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Medication Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={med.medicationName}
                                            onChange={(e) =>
                                                handleMedicationChange(index, 'medicationName', e.target.value)
                                            }
                                            placeholder="e.g., Amoxicillin"
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Dosage *
                                        </label>
                                        <input
                                            type="text"
                                            value={med.dosage}
                                            onChange={(e) =>
                                                handleMedicationChange(index, 'dosage', e.target.value)
                                            }
                                            placeholder="e.g., 500mg"
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Form
                                        </label>
                                        <select
                                            value={med.dosageForm}
                                            onChange={(e) =>
                                                handleMedicationChange(index, 'dosageForm', e.target.value)
                                            }
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                        >
                                            {dosageFormOptions.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Frequency
                                        </label>
                                        <select
                                            value={med.frequency}
                                            onChange={(e) =>
                                                handleMedicationChange(index, 'frequency', e.target.value)
                                            }
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                        >
                                            {frequencyOptions.map((freq) => (
                                                <option key={freq} value={freq}>
                                                    {freq}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Timing
                                        </label>
                                        <select
                                            value={med.timing}
                                            onChange={(e) =>
                                                handleMedicationChange(index, 'timing', e.target.value)
                                            }
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                        >
                                            {timingOptions.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Duration
                                        </label>
                                        <input
                                            type="text"
                                            value={med.duration}
                                            onChange={(e) =>
                                                handleMedicationChange(index, 'duration', e.target.value)
                                            }
                                            placeholder="e.g., 5 days"
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Quantity
                                        </label>
                                        <input
                                            type="number"
                                            value={med.quantity}
                                            onChange={(e) =>
                                                handleMedicationChange(index, 'quantity', parseInt(e.target.value) || 1)
                                            }
                                            min="1"
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                        />
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Special Instructions
                                        </label>
                                        <input
                                            type="text"
                                            value={med.specialInstructions}
                                            onChange={(e) =>
                                                handleMedicationChange(index, 'specialInstructions', e.target.value)
                                            }
                                            placeholder="Any special instructions for this medication"
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Additional Info */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                General Instructions
                            </label>
                            <textarea
                                value={instructions}
                                onChange={(e) => setInstructions(e.target.value)}
                                placeholder="Any general instructions for the patient..."
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Dietary Advice
                            </label>
                            <textarea
                                value={dietaryAdvice}
                                onChange={(e) => setDietaryAdvice(e.target.value)}
                                placeholder="Any dietary restrictions or advice..."
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Warnings
                            </label>
                            <textarea
                                value={warnings}
                                onChange={(e) => setWarnings(e.target.value)}
                                placeholder="Any warnings or precautions..."
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Valid Until *
                            </label>
                            <input
                                type="date"
                                value={validUntil}
                                onChange={(e) => setValidUntil(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-6 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 disabled:opacity-50"
                    >
                        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                        Create Prescription
                    </button>
                </div>
            </form>
        </div>
    );
}
