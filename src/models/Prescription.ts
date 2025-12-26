import mongoose, { Schema, Document, Model } from 'mongoose';

export enum PrescriptionStatus {
    ACTIVE = 'active',
    DISPENSED = 'dispensed',
    EXPIRED = 'expired',
    CANCELLED = 'cancelled',
}

export enum DosageForm {
    TABLET = 'tablet',
    CAPSULE = 'capsule',
    SYRUP = 'syrup',
    INJECTION = 'injection',
    CREAM = 'cream',
    GEL = 'gel',
    DROPS = 'drops',
    OINTMENT = 'ointment',
    MOUTHWASH = 'mouthwash',
    OTHER = 'other',
}

export enum MedicationTiming {
    BEFORE_FOOD = 'before_food',
    AFTER_FOOD = 'after_food',
    WITH_FOOD = 'with_food',
    EMPTY_STOMACH = 'empty_stomach',
    ANY = 'any',
}

export interface IMedication {
    medicationName: string;
    genericName?: string;
    brandName?: string;
    dosage: string;
    dosageForm: DosageForm;
    frequency: string;
    timing: MedicationTiming;
    duration: string;
    quantity: number;
    specialInstructions?: string;
}

export interface IPrescription extends Document {
    _id: mongoose.Types.ObjectId;
    prescriptionNumber: string;
    patientId: mongoose.Types.ObjectId;
    prescribedBy: mongoose.Types.ObjectId;
    appointmentId?: mongoose.Types.ObjectId;
    diagnosis: string;
    medications: IMedication[];
    instructions?: string;
    dietaryAdvice?: string;
    warnings?: string;
    validUntil: Date;
    status: PrescriptionStatus;
    dispensedAt?: Date;
    dispensedBy?: string;
    createdAt: Date;
    updatedAt: Date;
}

const MedicationSchema = new Schema<IMedication>(
    {
        medicationName: {
            type: String,
            required: [true, 'Medication name is required'],
            trim: true,
        },
        genericName: {
            type: String,
            trim: true,
        },
        brandName: {
            type: String,
            trim: true,
        },
        dosage: {
            type: String,
            required: [true, 'Dosage is required'],
            trim: true,
        },
        dosageForm: {
            type: String,
            enum: Object.values(DosageForm),
            default: DosageForm.TABLET,
        },
        frequency: {
            type: String,
            required: [true, 'Frequency is required'],
            trim: true,
        },
        timing: {
            type: String,
            enum: Object.values(MedicationTiming),
            default: MedicationTiming.AFTER_FOOD,
        },
        duration: {
            type: String,
            required: [true, 'Duration is required'],
            trim: true,
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: 1,
        },
        specialInstructions: {
            type: String,
            trim: true,
        },
    },
    { _id: false }
);

const PrescriptionSchema = new Schema<IPrescription>(
    {
        prescriptionNumber: {
            type: String,
            required: true,
            unique: true,
        },
        patientId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Patient is required'],
        },
        prescribedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Prescriber is required'],
        },
        appointmentId: {
            type: Schema.Types.ObjectId,
            ref: 'Appointment',
        },
        diagnosis: {
            type: String,
            required: [true, 'Diagnosis is required'],
            trim: true,
        },
        medications: {
            type: [MedicationSchema],
            validate: {
                validator: function (v: IMedication[]) {
                    return v && v.length > 0;
                },
                message: 'At least one medication is required',
            },
        },
        instructions: {
            type: String,
            trim: true,
        },
        dietaryAdvice: {
            type: String,
            trim: true,
        },
        warnings: {
            type: String,
            trim: true,
        },
        validUntil: {
            type: Date,
            required: [true, 'Valid until date is required'],
        },
        status: {
            type: String,
            enum: Object.values(PrescriptionStatus),
            default: PrescriptionStatus.ACTIVE,
        },
        dispensedAt: {
            type: Date,
        },
        dispensedBy: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for efficient querying
PrescriptionSchema.index({ prescriptionNumber: 1 });
PrescriptionSchema.index({ patientId: 1 });
PrescriptionSchema.index({ prescribedBy: 1 });
PrescriptionSchema.index({ status: 1 });
PrescriptionSchema.index({ createdAt: -1 });
PrescriptionSchema.index({ validUntil: 1 });

const Prescription: Model<IPrescription> =
    mongoose.models.Prescription || mongoose.model<IPrescription>('Prescription', PrescriptionSchema);

export default Prescription;

// Helper function to generate prescription number
export async function generatePrescriptionNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await Prescription.countDocuments();
    return `RX-${year}-${String(count + 1).padStart(6, '0')}`;
}
