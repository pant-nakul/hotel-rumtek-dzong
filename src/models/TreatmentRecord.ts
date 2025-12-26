import mongoose, { Schema, Document, Model } from 'mongoose';

// Enums
export enum TreatmentRecordStatus {
    IN_PROGRESS = 'in-progress',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
}

// Interfaces
export interface IProcedure {
    chiefComplaint: string;
    diagnosis: string;
    procedureNotes: string;
    materialsUsed: string[];
    complications?: string;
}

export interface ITreatmentRecord extends Document {
    _id: mongoose.Types.ObjectId;
    recordNumber: string;
    patientId: mongoose.Types.ObjectId;
    appointmentId?: mongoose.Types.ObjectId;
    treatmentPlanId?: mongoose.Types.ObjectId;
    treatmentTypeId?: mongoose.Types.ObjectId;
    treatmentName: string;
    performedBy: mongoose.Types.ObjectId;
    toothNumbers: string[];
    surfaces?: string[];
    procedure: IProcedure;
    prescriptions?: mongoose.Types.ObjectId[];
    fee?: number;
    paymentId?: mongoose.Types.ObjectId;
    followUpRequired: boolean;
    followUpDate?: Date;
    followUpNotes?: string;
    status: TreatmentRecordStatus;
    performedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

// Schemas
const ProcedureSchema = new Schema<IProcedure>(
    {
        chiefComplaint: {
            type: String,
            required: [true, 'Chief complaint is required'],
            trim: true,
        },
        diagnosis: {
            type: String,
            required: [true, 'Diagnosis is required'],
            trim: true,
        },
        procedureNotes: {
            type: String,
            trim: true,
            default: '',
        },
        materialsUsed: {
            type: [String],
            default: [],
        },
        complications: {
            type: String,
            trim: true,
        },
    },
    { _id: false }
);

const TreatmentRecordSchema = new Schema<ITreatmentRecord>(
    {
        recordNumber: {
            type: String,
            required: true,
            unique: true,
        },
        patientId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Patient is required'],
        },
        appointmentId: {
            type: Schema.Types.ObjectId,
            ref: 'Appointment',
        },
        treatmentPlanId: {
            type: Schema.Types.ObjectId,
            ref: 'TreatmentPlan',
        },
        treatmentTypeId: {
            type: Schema.Types.ObjectId,
            ref: 'TreatmentType',
        },
        treatmentName: {
            type: String,
            required: [true, 'Treatment name is required'],
            trim: true,
        },
        performedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Performed by (dentist) is required'],
        },
        toothNumbers: {
            type: [String],
            default: [],
        },
        surfaces: {
            type: [String],
            default: [],
        },
        procedure: {
            type: ProcedureSchema,
            required: [true, 'Procedure details are required'],
        },
        prescriptions: {
            type: [Schema.Types.ObjectId],
            ref: 'Prescription',
            default: [],
        },
        fee: {
            type: Number,
            min: 0,
        },
        paymentId: {
            type: Schema.Types.ObjectId,
            ref: 'Payment',
        },
        followUpRequired: {
            type: Boolean,
            default: false,
        },
        followUpDate: {
            type: Date,
        },
        followUpNotes: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: Object.values(TreatmentRecordStatus),
            default: TreatmentRecordStatus.COMPLETED,
        },
        performedAt: {
            type: Date,
            required: [true, 'Performed at date is required'],
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for efficient querying
TreatmentRecordSchema.index({ recordNumber: 1 });
TreatmentRecordSchema.index({ patientId: 1 });
TreatmentRecordSchema.index({ performedBy: 1 });
TreatmentRecordSchema.index({ treatmentTypeId: 1 });
TreatmentRecordSchema.index({ status: 1 });
TreatmentRecordSchema.index({ performedAt: -1 });
TreatmentRecordSchema.index({ createdAt: -1 });
TreatmentRecordSchema.index({ appointmentId: 1 });

const TreatmentRecord: Model<ITreatmentRecord> =
    mongoose.models.TreatmentRecord || mongoose.model<ITreatmentRecord>('TreatmentRecord', TreatmentRecordSchema);

export default TreatmentRecord;

// Helper function to generate record number
export async function generateRecordNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await TreatmentRecord.countDocuments();
    return `TR-${year}-${String(count + 1).padStart(6, '0')}`;
}
