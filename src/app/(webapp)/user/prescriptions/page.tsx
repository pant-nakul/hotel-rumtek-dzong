'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
    FileText,
    Search,
    Loader2,
    Eye,
    Printer,
    ChevronLeft,
    ChevronRight,
    Calendar,
    X,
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

interface Prescription {
    _id: string;
    prescriptionNumber: string;
    prescribedBy: { _id: string; name: string };
    diagnosis: string;
    medications: Medication[];
    instructions?: string;
    dietaryAdvice?: string;
    warnings?: string;
    status: string;
    validUntil: string;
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

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

interface User {
    name: string;
    mobileNumber: string;
    email: string;
}

const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    dispensed: 'bg-blue-100 text-blue-700',
    expired: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
};

export default function UserPrescriptionsPage() {
    const printRef = useRef<HTMLDivElement>(null);
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [settings, setSettings] = useState<Settings | null>(null);
    const [clinicData, setClinicData] = useState<IClinicData | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState<Pagination>({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });

    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);

    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: selectedPrescription?.prescriptionNumber || 'Prescription',
    });

    // Fetch settings, user, and clinic data on mount
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [settingsRes, userRes, clinicRes] = await Promise.all([
                    fetch('/api/settings'),
                    fetch('/api/auth/me'),
                    fetch('/api/clinic'),
                ]);

                const settingsData = await settingsRes.json();
                const userData = await userRes.json();
                const clinicApiData = await clinicRes.json();

                if (settingsData.success) {
                    setSettings(settingsData.data);
                }
                if (userData.user) {
                    setCurrentUser(userData.user);
                }
                if (clinicApiData.success) {
                    setClinicData(clinicApiData.data);
                }
            } catch (err) {
                console.error('Error fetching initial data:', err);
            }
        };

        fetchInitialData();
    }, []);

    const fetchPrescriptions = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: pagination.page.toString(),
                limit: pagination.limit.toString(),
            });
            if (search) params.append('search', search);

            const response = await fetch(`/api/prescriptions?${params}`);
            const data = await response.json();

            if (data.success) {
                setPrescriptions(data.data);
                setPagination(data.pagination);
            }
        } catch (err) {
            console.error('Error fetching prescriptions:', err);
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, search]);

    useEffect(() => {
        fetchPrescriptions();
    }, [fetchPrescriptions]);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput);
            setPagination((prev) => ({ ...prev, page: 1 }));
        }, 500);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    // Prepare data for Prescription component
    const getPrescriptionData = (prescription: Prescription) => ({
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
            name: currentUser?.name || '',
            email: currentUser?.email,
            mobile: currentUser?.mobileNumber,
        },
        doctor: {
            name: prescription.prescribedBy?.name || 'Doctor',
        },
        // Pass clinic data with raw values (ignoring visibility for prescriptions)
        clinicData: clinicData ? {
            clinic: extractRawClinic(clinicData.clinic),
            doctor: extractRawDoctor(clinicData.doctor),
        } : undefined,
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">My Prescriptions</h1>
                <p className="text-gray-600">View your prescription history</p>
            </div>

            {/* Search */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by prescription number..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/50"
                    />
                </div>
            </div>

            {/* Prescriptions List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-[#4A90D9]" />
                    </div>
                ) : prescriptions.length === 0 ? (
                    <div className="text-center py-12">
                        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No prescriptions found</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {prescriptions.map((prescription) => (
                            <div
                                key={prescription._id}
                                className="p-4 hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="font-mono text-sm font-medium text-[#4A90D9]">
                                                {prescription.prescriptionNumber}
                                            </span>
                                            <span
                                                className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[prescription.status] ||
                                                    'bg-gray-100 text-gray-700'
                                                    }`}
                                            >
                                                {prescription.status.charAt(0).toUpperCase() +
                                                    prescription.status.slice(1)}
                                            </span>
                                        </div>
                                        <p className="text-gray-900 font-medium mb-1">
                                            {prescription.diagnosis}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            {prescription.medications.length} medication
                                            {prescription.medications.length !== 1 ? 's' : ''} •
                                            Prescribed by Dr. {prescription.prescribedBy?.name}
                                        </p>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                {formatDate(prescription.createdAt)}
                                            </span>
                                            <span>
                                                Valid until {formatDate(prescription.validUntil)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setSelectedPrescription(prescription)}
                                            className="flex items-center gap-2 px-3 py-2 text-[#4A90D9] border border-[#4A90D9] rounded-lg hover:bg-[#4A90D9]/10"
                                        >
                                            <Eye className="w-4 h-4" />
                                            View
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {!loading && prescriptions.length > 0 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                        <span className="text-sm text-gray-600">
                            Page {pagination.page} of {pagination.totalPages}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() =>
                                    setPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                                }
                                disabled={pagination.page === 1}
                                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() =>
                                    setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                                }
                                disabled={pagination.page === pagination.totalPages}
                                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Prescription Detail Modal */}
            {selectedPrescription && settings && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-auto">
                        {/* Modal Header */}
                        <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex items-center justify-between z-10">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    {selectedPrescription.prescriptionNumber}
                                </h2>
                                <p className="text-sm text-gray-500">
                                    {formatDate(selectedPrescription.createdAt)}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handlePrint()}
                                    className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                                >
                                    <Printer className="w-4 h-4" />
                                    Print
                                </button>
                                <button
                                    onClick={() => setSelectedPrescription(null)}
                                    className="p-2 hover:bg-gray-100 rounded-lg"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Modal Content (Printable) */}
                        <PrescriptionComponent
                            ref={printRef}
                            data={getPrescriptionData(selectedPrescription)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
