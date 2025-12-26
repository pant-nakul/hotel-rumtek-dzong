import React from 'react';
import { IRawClinicSection, IRawDoctorSection } from '@/lib/clinicTypes';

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
    prescription: {
        prescriptionNumber: string;
        date: string;
        validUntil: string;
        diagnosis: string;
        medications: Medication[];
        instructions?: string;
        dietaryAdvice?: string;
        warnings?: string;
    };
    patient: {
        name: string;
        email?: string;
        mobile?: string;
        address?: string;
        dateOfBirth?: string;
        gender?: string;
    };
    doctor: {
        name: string;
    };
    // Clinic data passed as raw values (no visibility filtering for prescriptions)
    clinicData?: {
        clinic: IRawClinicSection;
        doctor: IRawDoctorSection;
    };
}

interface PrescriptionProps {
    data: PrescriptionData;
}

const timingLabels: Record<string, string> = {
    before_food: 'Before Food',
    after_food: 'After Food',
    with_food: 'With Food',
    empty_stomach: 'Empty Stomach',
    any: 'Any Time',
};

const dosageFormLabels: Record<string, string> = {
    tablet: 'Tab.',
    capsule: 'Cap.',
    syrup: 'Syp.',
    injection: 'Inj.',
    cream: 'Cream',
    gel: 'Gel',
    drops: 'Drops',
    ointment: 'Oint.',
    mouthwash: 'M/W',
    other: '',
};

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

// Empty fallback data (when clinicData is not provided)
const emptyClinicData = {
    clinic: {
        name: '',
        fullName: '',
        phone: '',
        email: '',
        address: { line1: '', line2: '', city: '', state: '', pincode: '' },
        fullAddress: '',
    },
    doctor: {
        degrees: '',
        dciId: '',
    }
};

export const Prescription = React.forwardRef<HTMLDivElement, PrescriptionProps>(({ data }, ref) => {
    const { prescription, patient, doctor, clinicData } = data;

    // Use provided clinic data - no hardcoded fallbacks
    const clinic = clinicData?.clinic || emptyClinicData.clinic;
    const clinicDoctor = clinicData?.doctor || emptyClinicData.doctor;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const patientAge = patient.dateOfBirth ? calculateAge(patient.dateOfBirth) : '';

    return (
        <>
            <style jsx global>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 15mm 10mm;
                    }
                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>
            <div ref={ref} className="bg-white p-8 max-w-[800px] mx-auto text-sm">
                {/* Header */}
                <div className="flex justify-between items-start border-b-2 border-[#4A90D9] pb-4 mb-6">
                    <div className="flex items-start gap-4">
                        <img
                            src="/logo1.png"
                            alt={clinic.name}
                            className="w-16 h-16 object-contain"
                        />
                        <div>
                            <h1 className="text-xl font-bold text-[#4A90D9]">{clinic.fullName}</h1>
                            <div className="text-gray-600 text-xs mt-1">
                                <p>{clinic.address.line1}, {clinic.address.line2}</p>
                                <p>{clinic.address.city}, {clinic.address.state} - {clinic.address.pincode}</p>
                                <p>📞 {clinic.phone} | 📧 {clinic.email}</p>
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="bg-[#4A90D9] text-white px-4 py-1 rounded-full text-sm font-semibold mb-2">
                            ℞ PRESCRIPTION
                        </div>
                        <div className="text-xs text-gray-600 space-y-1">
                            <p><span className="font-medium">Rx No:</span> {prescription.prescriptionNumber}</p>
                            <p><span className="font-medium">Date:</span> {formatDate(prescription.date)}</p>
                        </div>
                    </div>
                </div>

                {/* Patient Info */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="col-span-2">
                            <label className="text-xs text-gray-500 uppercase tracking-wider">Patient Name</label>
                            <p className="font-semibold text-gray-900">{patient.name}</p>
                        </div>
                        {patientAge && (
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider">Age</label>
                                <p className="text-gray-900">{patientAge}</p>
                            </div>
                        )}
                        {patient.gender && (
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider">Gender</label>
                                <p className="text-gray-900">{patient.gender}</p>
                            </div>
                        )}
                        {patient.mobile && (
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider">Mobile</label>
                                <p className="text-gray-900">{patient.mobile}</p>
                            </div>
                        )}
                        {patient.email && (
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider">Email</label>
                                <p className="text-gray-900 text-xs">{patient.email}</p>
                            </div>
                        )}
                        {patient.address && (
                            <div className="col-span-2">
                                <label className="text-xs text-gray-500 uppercase tracking-wider">Address</label>
                                <p className="text-gray-900 text-xs">{patient.address}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Diagnosis */}
                <div className="mb-6">
                    <label className="text-xs text-gray-500 uppercase tracking-wider">Diagnosis / Chief Complaint</label>
                    <p className="text-gray-900 font-medium mt-1 p-3 bg-blue-50 rounded-lg border border-blue-100">
                        {prescription.diagnosis}
                    </p>
                </div>

                {/* Medications Table */}
                <div className="mb-6">
                    <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Medications</label>
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-[#4A90D9] text-white text-left text-xs">
                                <th className="py-2 px-3 rounded-tl-lg">#</th>
                                <th className="py-2 px-3">Medicine</th>
                                <th className="py-2 px-3">Dosage</th>
                                <th className="py-2 px-3">Frequency</th>
                                <th className="py-2 px-3">Duration</th>
                                <th className="py-2 px-3 rounded-tr-lg">Qty</th>
                            </tr>
                        </thead>
                        <tbody>
                            {prescription.medications.map((med, index) => (
                                <tr key={index} className="border-b border-gray-100">
                                    <td className="py-2 px-3 text-gray-500">{index + 1}</td>
                                    <td className="py-2 px-3">
                                        <span className="font-medium text-gray-900">
                                            {dosageFormLabels[med.dosageForm] || ''} {med.medicationName}
                                        </span>
                                        {med.specialInstructions && (
                                            <p className="text-xs text-orange-600 mt-0.5">
                                                ⚠ {med.specialInstructions}
                                            </p>
                                        )}
                                    </td>
                                    <td className="py-2 px-3 text-gray-700">{med.dosage}</td>
                                    <td className="py-2 px-3">
                                        <span className="font-medium text-gray-900">{med.frequency}</span>
                                        <span className="text-xs text-gray-500 block">
                                            {timingLabels[med.timing] || med.timing}
                                        </span>
                                    </td>
                                    <td className="py-2 px-3 text-gray-700">{med.duration}</td>
                                    <td className="py-2 px-3 text-gray-700 text-center">{med.quantity}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Additional Instructions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {prescription.instructions && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                            <label className="text-xs text-gray-500 uppercase tracking-wider">General Instructions</label>
                            <p className="text-gray-700 mt-1 text-sm whitespace-pre-wrap">{prescription.instructions}</p>
                        </div>
                    )}
                    {prescription.dietaryAdvice && (
                        <div className="p-3 bg-green-50 rounded-lg">
                            <label className="text-xs text-green-600 uppercase tracking-wider">🥗 Dietary Advice</label>
                            <p className="text-gray-700 mt-1 text-sm whitespace-pre-wrap">{prescription.dietaryAdvice}</p>
                        </div>
                    )}
                </div>

                {prescription.warnings && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg mb-6">
                        <label className="text-xs text-red-600 uppercase tracking-wider font-semibold">⚠️ Warning</label>
                        <p className="text-red-700 mt-1 text-sm">{prescription.warnings}</p>
                    </div>
                )}

                {/* Validity & Signature */}
                <div className="flex justify-between items-end border-t-2 border-gray-200 pt-6 mt-8">
                    <div className="text-xs text-gray-500">
                        <p><span className="font-medium">Valid Until:</span> {formatDate(prescription.validUntil)}</p>
                        <p className="mt-2 italic">This is a computer generated prescription.</p>
                    </div>
                    <div className="text-right">
                        <div className="w-48 border-b-2 border-gray-400 mb-2"></div>
                        <p className="font-semibold text-gray-900">Dr. {doctor.name}</p>
                        <p className="text-xs text-gray-500">{clinicDoctor.degrees}</p>
                        <p className="text-xs text-gray-500">Reg. No: {clinicDoctor.dciId}</p>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center text-gray-400 text-xs mt-8 pt-4 border-t border-gray-100">
                    <p>Thank you for choosing {clinic.fullName}. Get well soon!</p>
                    <p className="mt-1">For any queries, contact us at {clinic.phone} or visit us at {clinic.fullAddress}</p>
                </div>
            </div>
        </>
    );
});

Prescription.displayName = 'Prescription';
