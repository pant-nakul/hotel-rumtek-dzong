import mongoose, { Schema, Document, Model } from 'mongoose';

// Enums
export enum TreatmentPlanStatus {
    DRAFT = 'draft',
    PROPOSED = 'proposed',
    ACCEPTED = 'accepted',
    IN_PROGRESS = 'in-progress',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
}

export enum PhaseStatus {
    PENDING = 'pending',
    IN_PROGRESS = 'in-progress',
    COMPLETED = 'completed',
    SKIPPED = 'skipped',
}

// Interfaces
export interface IPhaseTreatment {
    treatmentTypeId: mongoose.Types.ObjectId;
    treatmentName: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    totalPrice: number;
    toothNumbers: string[];
}

export interface ITreatmentPhase {
    _id?: mongoose.Types.ObjectId;
    name: string;
    description?: string;
    order: number;
    status: PhaseStatus;
    treatments: IPhaseTreatment[];
    estimatedDuration: number; // in days
    scheduledAppointments?: mongoose.Types.ObjectId[];
    completedAt?: Date;
}

export interface ITreatmentPlan extends Document {
    _id: mongoose.Types.ObjectId;
    planNumber: string;
    patientId: mongoose.Types.ObjectId;
    dentistId: mongoose.Types.ObjectId;
    name: string;
    description?: string;
    status: TreatmentPlanStatus;
    phases: ITreatmentPhase[];
    totalEstimatedCost: number;
    totalActualCost: number;
    consentGiven: boolean;
    consentGivenAt?: Date;
    notes?: string;
    validUntil: Date;
    createdAt: Date;
    updatedAt: Date;
}

// Schemas
const PhaseTreatmentSchema = new Schema<IPhaseTreatment>(
    {
        treatmentTypeId: {
            type: Schema.Types.ObjectId,
            ref: 'TreatmentType',
            required: [true, 'Treatment type is required'],
        },
        treatmentName: {
            type: String,
            required: [true, 'Treatment name is required'],
            trim: true,
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: 1,
            default: 1,
        },
        unitPrice: {
            type: Number,
            required: [true, 'Unit price is required'],
            min: 0,
        },
        discount: {
            type: Number,
            min: 0,
            default: 0,
        },
        totalPrice: {
            type: Number,
            required: [true, 'Total price is required'],
            min: 0,
        },
        toothNumbers: {
            type: [String],
            default: [],
        },
    },
    { _id: false }
);

const TreatmentPhaseSchema = new Schema<ITreatmentPhase>(
    {
        name: {
            type: String,
            required: [true, 'Phase name is required'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        order: {
            type: Number,
            required: [true, 'Phase order is required'],
            min: 1,
        },
        status: {
            type: String,
            enum: Object.values(PhaseStatus),
            default: PhaseStatus.PENDING,
        },
        treatments: {
            type: [PhaseTreatmentSchema],
            validate: {
                validator: function (v: IPhaseTreatment[]) {
                    return v && v.length > 0;
                },
                message: 'At least one treatment is required per phase',
            },
        },
        estimatedDuration: {
            type: Number,
            min: 0,
            default: 1,
        },
        scheduledAppointments: {
            type: [Schema.Types.ObjectId],
            ref: 'Appointment',
            default: [],
        },
        completedAt: {
            type: Date,
        },
    },
    { _id: true }
);

const TreatmentPlanSchema = new Schema<ITreatmentPlan>(
    {
        planNumber: {
            type: String,
            required: true,
            unique: true,
        },
        patientId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Patient is required'],
        },
        dentistId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Dentist is required'],
        },
        name: {
            type: String,
            required: [true, 'Plan name is required'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: Object.values(TreatmentPlanStatus),
            default: TreatmentPlanStatus.DRAFT,
        },
        phases: {
            type: [TreatmentPhaseSchema],
            validate: {
                validator: function (v: ITreatmentPhase[]) {
                    return v && v.length > 0;
                },
                message: 'At least one phase is required',
            },
        },
        totalEstimatedCost: {
            type: Number,
            min: 0,
            default: 0,
        },
        totalActualCost: {
            type: Number,
            min: 0,
            default: 0,
        },
        consentGiven: {
            type: Boolean,
            default: false,
        },
        consentGivenAt: {
            type: Date,
        },
        notes: {
            type: String,
            trim: true,
        },
        validUntil: {
            type: Date,
            required: [true, 'Valid until date is required'],
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for efficient querying
TreatmentPlanSchema.index({ planNumber: 1 });
TreatmentPlanSchema.index({ patientId: 1 });
TreatmentPlanSchema.index({ dentistId: 1 });
TreatmentPlanSchema.index({ status: 1 });
TreatmentPlanSchema.index({ createdAt: -1 });
TreatmentPlanSchema.index({ validUntil: 1 });

// Pre-save middleware to calculate total costs
TreatmentPlanSchema.pre('save', async function () {
    if (this.phases && this.phases.length > 0) {
        this.totalEstimatedCost = this.phases.reduce((total, phase) => {
            return total + phase.treatments.reduce((phaseTotal, treatment) => {
                return phaseTotal + treatment.totalPrice;
            }, 0);
        }, 0);
    }
});

const TreatmentPlan: Model<ITreatmentPlan> =
    mongoose.models.TreatmentPlan || mongoose.model<ITreatmentPlan>('TreatmentPlan', TreatmentPlanSchema);

export default TreatmentPlan;

// Helper function to generate plan number
export async function generatePlanNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await TreatmentPlan.countDocuments();
    return `TP-${year}-${String(count + 1).padStart(6, '0')}`;
}

// Valid status transitions
export const validStatusTransitions: Record<TreatmentPlanStatus, TreatmentPlanStatus[]> = {
    [TreatmentPlanStatus.DRAFT]: [TreatmentPlanStatus.PROPOSED, TreatmentPlanStatus.CANCELLED],
    [TreatmentPlanStatus.PROPOSED]: [TreatmentPlanStatus.ACCEPTED, TreatmentPlanStatus.DRAFT, TreatmentPlanStatus.CANCELLED],
    [TreatmentPlanStatus.ACCEPTED]: [TreatmentPlanStatus.IN_PROGRESS, TreatmentPlanStatus.CANCELLED],
    [TreatmentPlanStatus.IN_PROGRESS]: [TreatmentPlanStatus.COMPLETED, TreatmentPlanStatus.CANCELLED],
    [TreatmentPlanStatus.COMPLETED]: [],
    [TreatmentPlanStatus.CANCELLED]: [],
};
