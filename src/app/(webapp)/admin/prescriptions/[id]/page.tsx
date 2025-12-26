'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import {
    ArrowLeft,
    Printer,
    Edit,
    Save,
    X,
    Loader2,
    AlertCircle,
    CheckCircle,
} from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { Prescription as PrescriptionComponent } from '@/components/Prescription';
import { IClinicData, IClinicSection, IDoctorSection, VisibleField } from '@/lib/clinicTypes';

// Helper function to extract raw value from VisibleField
function extractValue<T>(field: VisibleField<T> | undefined): T {
    return (field?.value ?? '') as T;
}

// Helper to extract raw clinic section for prescriptions (ignoring visibility)
function extractRawClinic(clinic: IClinicSection) {
    return {
        name: extractValue(clinic.name),
        tagline: extractValue(clinic.tagline),
        fullName: extractValue(clinic.fullName),
        description: extractValue(clinic.description),
        phone: extractValue(clinic.phone),
        email: extractValue(clinic.email),
        whatsapp: extractValue(clinic.whatsapp),
        address: extractValue(clinic.address) || { line1: '', line2: '', city: '', state: '', pincode: '' },
        fullAddress: extractValue(clinic.fullAddress),
        mapUrl: extractValue(clinic.mapUrl),
        mapEmbed: extractValue(clinic.mapEmbed),
        timings: extractValue(clinic.timings) || { weekdays: '', saturday: '', sunday: '' },
        parking: extractValue(clinic.parking),
    };
}

// Helper to extract raw doctor section for prescriptions (ignoring visibility)
function extractRawDoctor(doctor: IDoctorSection) {
    return {
        name: extractValue(doctor.name),
        firstName: extractValue(doctor.firstName),
        lastName: extractValue(doctor.lastName),
        title: extractValue(doctor.title),
        degrees: extractValue(doctor.degrees),
        designation: extractValue(doctor.designation),
        dciId: extractValue(doctor.dciId),
        experience: extractValue(doctor.experience),
        bio: extractValue(doctor.bio),
        philosophy: extractValue(doctor.philosophy),
        specializations: extractValue(doctor.specializations) || [],
        approach: extractValue(doctor.approach),
    };
}

interface Patient {
    _id: string;
    name: string;
    mobileNumber?: string;
    email?: string;
    address?: string;
    dateOfBirth?: string;
    gender?: string;
}

interface Medication {
    medicationName: string;
    genericName?: string;
    brandName?: string;
    dosage: string;
    dosageForm: string;
    frequency: string;
    timing: string;
    duration: string;
    quantity: number;
    specialInstructions?: string;
}

interface PrescriptionData {
    _id: string;
    prescriptionNumber: string;
    patientId: Patient;
    prescribedBy: { _id: string; name: string };
    appointmentId?: { appointmentDateTime: string; treatmentType: string };
    diagnosis: string;
    medications: Medication[];
    instructions?: string;
    dietaryAdvice?: string;
    warnings?: string;
    validUntil: string;
    status: string;
    createdAt: string;
}

interface Settings {
    clinicName: string;
    clinicAddress: {
        line1: string;
        line2: string;
        city: string;
        state: string;
        pincode: string;
    };
    clinicPhone: string;
    clinicEmail: string;
    clinicLogo: string;
}

const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    dispensed: 'bg-blue-100 text-blue-700',
    expired: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
};

export default function PrescriptionDetailPage() {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const printRef = useRef<HTMLDivElement>(null);

    const [prescription, setPrescription] = useState<PrescriptionData | null>(null);
    const [settings, setSettings] = useState<Settings | null>(null);
    const [clinicData, setClinicData] = useState<IClinicData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editMode, setEditMode] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    // Edit form state
    const [editStatus, setEditStatus] = useState('');

    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: prescription?.prescriptionNumber || 'Prescription',
    });

    // Fetch prescription, settings, and clinic data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [prescriptionRes, settingsRes, clinicRes] = await Promise.all([
                    fetch(`/api/prescriptions/${params.id}`),
                    fetch('/api/settings'),
                    fetch('/api/clinic'),
                ]);

                const prescriptionData = await prescriptionRes.json();
                const settingsData = await settingsRes.json();
                const clinicApiData = await clinicRes.json();

                if (prescriptionData.success) {
                    setPrescription(prescriptionData.data);
                    setEditStatus(prescriptionData.data.status);
                } else {
                    setError(prescriptionData.error || 'Failed to fetch prescription');
                }

                if (settingsData.success) {
                    setSettings(settingsData.data);
                }

                if (clinicApiData.success) {
                    setClinicData(clinicApiData.data);
                }
            } catch (err) {
                setError('Failed to fetch prescription');
                console.error('Error fetching prescription:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [params.id]);

    // Auto-print if ?print=true
    useEffect(() => {
        if (searchParams.get('print') === 'true' && prescription && settings && !loading) {
            setTimeout(() => {
                handlePrint();
            }, 500);
        }
    }, [searchParams, prescription, settings, loading, handlePrint]);

    const handleSaveStatus = async () => {
        setSaving(true);
        setError(null);

        try {
            const response = await fetch(`/api/prescriptions/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: editStatus }),
            });

            const data = await response.json();

            if (data.success) {
                setPrescription(data.data);
                setEditMode(false);
                setSaveSuccess(true);
                setTimeout(() => setSaveSuccess(false), 3000);
            } else {
                setError(data.error || 'Failed to update prescription');
            }
        } catch (err) {
            setError('Failed to update prescription');
            console.error('Error updating prescription:', err);
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#4A90D9]" />
            </div>
        );
    }

    if (error && !prescription) {
        return (
            <div className="space-y-6">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Back
                </button>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-700">{error}</p>
                </div>
            </div>
        );
    }

    if (!prescription) return null;

    // Prepare data for Prescription component
    // Clinic data is passed with raw values (no visibility filtering for prescriptions)
    const prescriptionComponentData = {
        prescription: {
            prescriptionNumber: prescription.prescriptionNumber,
            date: prescription.createdAt,
            validUntil: prescription.validUntil,
            diagnosis: prescription.diagnosis,
            medications: prescription.medications,
            instructions: prescription.instructions,
            dietaryAdvice: prescription.dietaryAdvice,
            warnings: prescription.warnings,
        },
        patient: {
            name: prescription.patientId?.name || 'Unknown',
            email: prescription.patientId?.email,
            mobile: prescription.patientId?.mobileNumber,
            address: prescription.patientId?.address,
            dateOfBirth: prescription.patientId?.dateOfBirth,
            gender: prescription.patientId?.gender,
        },
        doctor: {
            name: prescription.prescribedBy?.name || 'Doctor',
        },
        // Pass clinic data with raw values (ignoring visibility for prescriptions)
        clinicData: clinicData ? {
            clinic: extractRawClinic(clinicData.clinic),
            doctor: extractRawDoctor(clinicData.doctor),
        } : undefined,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {prescription.prescriptionNumber}
                        </h1>
                        <p className="text-gray-600">
                            Prescribed on {formatDate(prescription.createdAt)}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span
                        className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${statusColors[prescription.status] || 'bg-gray-100 text-gray-700'
                            }`}
                    >
                        {prescription.status.charAt(0).toUpperCase() + prescription.status.slice(1)}
                    </span>
                    <button
                        onClick={() => handlePrint()}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                        <Printer className="w-5 h-5" />
                        Print
                    </button>
                    {!editMode ? (
                        <button
                            onClick={() => setEditMode(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-[#4A90D9] text-white rounded-lg hover:opacity-90"
                        >
                            <Edit className="w-5 h-5" />
                            Edit Status
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <select
                                value={editStatus}
                                onChange={(e) => setEditStatus(e.target.value)}
                                className="px-3 py-2 border border-gray-200 rounded-lg"
                            >
                                <option value="active">Active</option>
                                <option value="dispensed">Dispensed</option>
                                <option value="expired">Expired</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                            <button
                                onClick={handleSaveStatus}
                                disabled={saving}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                            >
                                {saving ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4" />
                                )}
                                Save
                            </button>
                            <button
                                onClick={() => {
                                    setEditMode(false);
                                    setEditStatus(prescription.status);
                                }}
                                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Success Message */}
            {saveSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3 no-print">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <p className="text-green-700">Prescription updated successfully!</p>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 no-print">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            {/* Printable Prescription Component */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <PrescriptionComponent ref={printRef} data={prescriptionComponentData} />
            </div>
        </div>
    );
}
