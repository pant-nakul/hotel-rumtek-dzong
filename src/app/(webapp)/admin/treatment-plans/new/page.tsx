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
    ChevronDown,
    ChevronUp,
} from 'lucide-react';

interface Patient {
    _id: string;
    name: string;
    mobileNumber: string;
    email?: string;
    dateOfBirth?: string;
    gender?: string;
}

interface TreatmentType {
    _id: string;
    name: string;
    price: number;
    description?: string;
}

interface PhaseTreatment {
    treatmentTypeId: string;
    treatmentName: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    totalPrice: number;
    toothNumbers: string[];
}

interface Phase {
    name: string;
    description: string;
    treatments: PhaseTreatment[];
    estimatedDuration: number;
    isExpanded: boolean;
}

const emptyTreatment: PhaseTreatment = {
    treatmentTypeId: '',
    treatmentName: '',
    quantity: 1,
    unitPrice: 0,
    discount: 0,
    totalPrice: 0,
    toothNumbers: [],
};

const emptyPhase: Phase = {
    name: '',
    description: '',
    treatments: [{ ...emptyTreatment }],
    estimatedDuration: 7,
    isExpanded: true,
};

export default function NewTreatmentPlanPage() {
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

    // Treatment types
    const [treatmentTypes, setTreatmentTypes] = useState<TreatmentType[]>([]);
    const [loadingTreatmentTypes, setLoadingTreatmentTypes] = useState(true);

    // Form data
    const [planName, setPlanName] = useState('');
    const [description, setDescription] = useState('');
    const [phases, setPhases] = useState<Phase[]>([{ ...emptyPhase }]);
    const [notes, setNotes] = useState('');
    const [validUntil, setValidUntil] = useState(() => {
        const date = new Date();
        date.setMonth(date.getMonth() + 6);
        return date.toISOString().split('T')[0];
    });

    // Load treatment types
    useEffect(() => {
        const fetchTreatmentTypes = async () => {
            try {
                const response = await fetch('/api/treatment-types');
                const data = await response.json();
                if (data.success) {
                    setTreatmentTypes(data.data.filter((t: TreatmentType & { isActive?: boolean }) => t.isActive !== false));
                }
            } catch (err) {
                console.error('Error fetching treatment types:', err);
            } finally {
                setLoadingTreatmentTypes(false);
            }
        };
        fetchTreatmentTypes();
    }, []);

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

    // Calculate total cost
    const calculateTotalCost = () => {
        return phases.reduce((total, phase) => {
            return total + phase.treatments.reduce((phaseTotal, treatment) => {
                return phaseTotal + treatment.totalPrice;
            }, 0);
        }, 0);
    };

    // Phase handlers
    const handleAddPhase = () => {
        setPhases([
            ...phases,
            {
                name: `Phase ${phases.length + 1}`,
                description: '',
                treatments: [{ ...emptyTreatment }],
                estimatedDuration: 7,
                isExpanded: true,
            },
        ]);
    };

    const handleRemovePhase = (index: number) => {
        if (phases.length > 1) {
            setPhases(phases.filter((_, i) => i !== index));
        }
    };

    const handlePhaseChange = (index: number, field: keyof Phase, value: string | number | boolean) => {
        const updated = [...phases];
        updated[index] = { ...updated[index], [field]: value };
        setPhases(updated);
    };

    const togglePhaseExpanded = (index: number) => {
        const updated = [...phases];
        updated[index].isExpanded = !updated[index].isExpanded;
        setPhases(updated);
    };

    // Treatment handlers
    const handleAddTreatment = (phaseIndex: number) => {
        const updated = [...phases];
        updated[phaseIndex] = {
            ...updated[phaseIndex],
            treatments: [...updated[phaseIndex].treatments, { ...emptyTreatment }],
        };
        setPhases(updated);
    };

    const handleRemoveTreatment = (phaseIndex: number, treatmentIndex: number) => {
        const updated = [...phases];
        if (updated[phaseIndex].treatments.length > 1) {
            updated[phaseIndex].treatments = updated[phaseIndex].treatments.filter(
                (_, i) => i !== treatmentIndex
            );
            setPhases(updated);
        }
    };

    const handleTreatmentChange = (
        phaseIndex: number,
        treatmentIndex: number,
        field: keyof PhaseTreatment,
        value: string | number | string[]
    ) => {
        const updated = [...phases];
        const treatment = updated[phaseIndex].treatments[treatmentIndex];

        if (field === 'treatmentTypeId') {
            const selectedType = treatmentTypes.find((t) => t._id === value);
            if (selectedType) {
                treatment.treatmentTypeId = selectedType._id;
                treatment.treatmentName = selectedType.name;
                treatment.unitPrice = selectedType.price;
                treatment.totalPrice = selectedType.price * treatment.quantity - treatment.discount;
            }
        } else {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (treatment as any)[field] = value;

            // Recalculate total price
            if (['quantity', 'unitPrice', 'discount'].includes(field)) {
                treatment.totalPrice = treatment.unitPrice * treatment.quantity - treatment.discount;
                if (treatment.totalPrice < 0) treatment.totalPrice = 0;
            }
        }

        setPhases(updated);
    };

    const handleSubmit = async (saveAsDraft: boolean) => {
        setError(null);
        setLoading(true);

        // Validation
        if (!selectedPatient) {
            setError('Please select a patient');
            setLoading(false);
            return;
        }

        if (!planName.trim()) {
            setError('Plan name is required');
            setLoading(false);
            return;
        }

        for (let i = 0; i < phases.length; i++) {
            if (!phases[i].name.trim()) {
                setError(`Phase ${i + 1}: Name is required`);
                setLoading(false);
                return;
            }

            for (let j = 0; j < phases[i].treatments.length; j++) {
                if (!phases[i].treatments[j].treatmentTypeId) {
                    setError(`Phase ${i + 1}, Treatment ${j + 1}: Please select a treatment type`);
                    setLoading(false);
                    return;
                }
            }
        }

        try {
            // Remove isExpanded from phases before sending
            const preparedPhases = phases.map(({ isExpanded, ...phase }) => ({
                ...phase,
                // Ensure isExpanded is consumed to avoid lint errors
                _expanded: isExpanded,
            }));
            // Remove _expanded before sending
            const cleanPhases = preparedPhases.map(({ _expanded, ...rest }) => rest);

            const response = await fetch('/api/treatment-plans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    patientId: selectedPatient._id,
                    name: planName.trim(),
                    description: description.trim(),
                    phases: cleanPhases,
                    notes: notes.trim(),
                    validUntil,
                    status: saveAsDraft ? 'draft' : 'proposed',
                }),
            });

            const data = await response.json();

            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/admin/treatment-plans');
                }, 1500);
            } else {
                setError(data.error || 'Failed to create treatment plan');
            }
        } catch (err) {
            setError('Failed to create treatment plan');
            console.error('Error creating treatment plan:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    if (loadingTreatmentTypes) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#4A90D9]" />
            </div>
        );
    }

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
                    <h1 className="text-2xl font-bold text-gray-900">New Treatment Plan</h1>
                    <p className="text-gray-600">Create a comprehensive treatment plan for a patient</p>
                </div>
            </div>

            {/* Success Message */}
            {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <p className="text-green-700">Treatment plan created successfully! Redirecting...</p>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            <div className="space-y-6">
                {/* Patient Selection */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient Details</h2>
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Select Patient *
                        </label>
                        {selectedPatient ? (
                            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="font-semibold text-gray-900">{selectedPatient.name}</p>
                                        <p className="text-sm text-gray-600">{selectedPatient.mobileNumber}</p>
                                        {selectedPatient.email && (
                                            <p className="text-sm text-gray-500">{selectedPatient.email}</p>
                                        )}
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

                {/* Plan Details */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Plan Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Plan Name *
                            </label>
                            <input
                                type="text"
                                value={planName}
                                onChange={(e) => setPlanName(e.target.value)}
                                placeholder="e.g., Complete Root Canal Treatment"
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
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Description
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Brief description of the treatment plan..."
                                rows={2}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                            />
                        </div>
                    </div>
                </div>

                {/* Phases */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-900">Treatment Phases</h2>
                        <button
                            type="button"
                            onClick={handleAddPhase}
                            className="flex items-center gap-2 text-[#4A90D9] hover:text-[#3a7bc8]"
                        >
                            <Plus className="w-5 h-5" />
                            Add Phase
                        </button>
                    </div>

                    <div className="space-y-4">
                        {phases.map((phase, phaseIndex) => (
                            <div
                                key={phaseIndex}
                                className="border border-gray-200 rounded-lg overflow-hidden"
                            >
                                {/* Phase Header */}
                                <div
                                    className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer"
                                    onClick={() => togglePhaseExpanded(phaseIndex)}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="w-8 h-8 rounded-full bg-[#4A90D9] text-white flex items-center justify-center text-sm font-medium">
                                            {phaseIndex + 1}
                                        </span>
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {phase.name || `Phase ${phaseIndex + 1}`}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {phase.treatments.length} treatment(s) •{' '}
                                                {formatCurrency(
                                                    phase.treatments.reduce((t, tr) => t + tr.totalPrice, 0)
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {phases.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleRemovePhase(phaseIndex);
                                                }}
                                                className="p-1 text-red-500 hover:text-red-700"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                        {phase.isExpanded ? (
                                            <ChevronUp className="w-5 h-5 text-gray-400" />
                                        ) : (
                                            <ChevronDown className="w-5 h-5 text-gray-400" />
                                        )}
                                    </div>
                                </div>

                                {/* Phase Content */}
                                {phase.isExpanded && (
                                    <div className="p-4 space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Phase Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={phase.name}
                                                    onChange={(e) =>
                                                        handlePhaseChange(phaseIndex, 'name', e.target.value)
                                                    }
                                                    placeholder="e.g., Initial Consultation"
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Estimated Duration (days)
                                                </label>
                                                <input
                                                    type="number"
                                                    value={phase.estimatedDuration}
                                                    onChange={(e) =>
                                                        handlePhaseChange(
                                                            phaseIndex,
                                                            'estimatedDuration',
                                                            parseInt(e.target.value) || 1
                                                        )
                                                    }
                                                    min="1"
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Description
                                                </label>
                                                <input
                                                    type="text"
                                                    value={phase.description}
                                                    onChange={(e) =>
                                                        handlePhaseChange(phaseIndex, 'description', e.target.value)
                                                    }
                                                    placeholder="Brief description..."
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                                />
                                            </div>
                                        </div>

                                        {/* Treatments */}
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <label className="text-sm font-medium text-gray-700">
                                                    Treatments
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={() => handleAddTreatment(phaseIndex)}
                                                    className="text-sm text-[#4A90D9] hover:text-[#3a7bc8]"
                                                >
                                                    + Add Treatment
                                                </button>
                                            </div>

                                            <div className="space-y-3">
                                                {phase.treatments.map((treatment, treatmentIndex) => (
                                                    <div
                                                        key={treatmentIndex}
                                                        className="p-3 bg-gray-50 rounded-lg"
                                                    >
                                                        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                                                            <div className="md:col-span-2">
                                                                <label className="block text-xs text-gray-500 mb-1">
                                                                    Treatment Type *
                                                                </label>
                                                                <select
                                                                    value={treatment.treatmentTypeId}
                                                                    onChange={(e) =>
                                                                        handleTreatmentChange(
                                                                            phaseIndex,
                                                                            treatmentIndex,
                                                                            'treatmentTypeId',
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                                                >
                                                                    <option value="">Select treatment...</option>
                                                                    {treatmentTypes.map((type) => (
                                                                        <option key={type._id} value={type._id}>
                                                                            {type.name} ({formatCurrency(type.price)})
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs text-gray-500 mb-1">
                                                                    Qty
                                                                </label>
                                                                <input
                                                                    type="number"
                                                                    value={treatment.quantity}
                                                                    onChange={(e) =>
                                                                        handleTreatmentChange(
                                                                            phaseIndex,
                                                                            treatmentIndex,
                                                                            'quantity',
                                                                            parseInt(e.target.value) || 1
                                                                        )
                                                                    }
                                                                    min="1"
                                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs text-gray-500 mb-1">
                                                                    Unit Price
                                                                </label>
                                                                <input
                                                                    type="number"
                                                                    value={treatment.unitPrice}
                                                                    onChange={(e) =>
                                                                        handleTreatmentChange(
                                                                            phaseIndex,
                                                                            treatmentIndex,
                                                                            'unitPrice',
                                                                            parseFloat(e.target.value) || 0
                                                                        )
                                                                    }
                                                                    min="0"
                                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs text-gray-500 mb-1">
                                                                    Discount
                                                                </label>
                                                                <input
                                                                    type="number"
                                                                    value={treatment.discount}
                                                                    onChange={(e) =>
                                                                        handleTreatmentChange(
                                                                            phaseIndex,
                                                                            treatmentIndex,
                                                                            'discount',
                                                                            parseFloat(e.target.value) || 0
                                                                        )
                                                                    }
                                                                    min="0"
                                                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                                                                />
                                                            </div>
                                                            <div className="flex items-end gap-2">
                                                                <div className="flex-1">
                                                                    <label className="block text-xs text-gray-500 mb-1">
                                                                        Total
                                                                    </label>
                                                                    <p className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium">
                                                                        {formatCurrency(treatment.totalPrice)}
                                                                    </p>
                                                                </div>
                                                                {phase.treatments.length > 1 && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleRemoveTreatment(phaseIndex, treatmentIndex)
                                                                        }
                                                                        className="p-2 text-red-500 hover:text-red-700"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Notes */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Notes</h2>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Any additional notes for the treatment plan..."
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                    />
                </div>

                {/* Summary & Actions */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-center sm:text-left">
                            <p className="text-sm text-gray-600">Total Estimated Cost</p>
                            <p className="text-2xl font-bold text-[#4A90D9]">
                                {formatCurrency(calculateTotalCost())}
                            </p>
                            <p className="text-sm text-gray-500">
                                {phases.length} phase(s) •{' '}
                                {phases.reduce((t, p) => t + p.treatments.length, 0)} treatment(s)
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="px-6 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => handleSubmit(true)}
                                disabled={loading}
                                className="px-6 py-2 border border-[#4A90D9] text-[#4A90D9] rounded-lg hover:bg-[#4A90D9]/10 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save as Draft'}
                            </button>
                            <button
                                type="button"
                                onClick={() => handleSubmit(false)}
                                disabled={loading}
                                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 disabled:opacity-50"
                            >
                                {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                                Save & Propose
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
