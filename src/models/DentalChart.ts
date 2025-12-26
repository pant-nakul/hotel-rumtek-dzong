import mongoose, { Schema, Document, Model } from 'mongoose';

// Enums
export enum ToothStatus {
    PRESENT = 'present',
    MISSING = 'missing',
    IMPACTED = 'impacted',
    UNERUPTED = 'unerupted',
}

export enum ToothConditionType {
    CAVITY = 'cavity',
    FILLING = 'filling',
    CROWN = 'crown',
    BRIDGE = 'bridge',
    IMPLANT = 'implant',
    ROOT_CANAL = 'root_canal',
    EXTRACTION = 'extraction',
    VENEER = 'veneer',
    SEALANT = 'sealant',
    FRACTURE = 'fracture',
    ABSCESS = 'abscess',
    PERIODONTITIS = 'periodontitis',
    GINGIVITIS = 'gingivitis',
    DECAY = 'decay',
    WEAR = 'wear',
    SENSITIVITY = 'sensitivity',
    OTHER = 'other',
}

export enum ConditionStatus {
    EXISTING = 'existing',
    TREATED = 'treated',
    PLANNED = 'planned',
}

export enum Severity {
    MILD = 'mild',
    MODERATE = 'moderate',
    SEVERE = 'severe',
}

// Surfaces: M=Mesial, D=Distal, O=Occlusal, B=Buccal, L=Lingual, I=Incisal
export type ToothSurface = 'M' | 'D' | 'O' | 'B' | 'L' | 'I';

// FDI Tooth Numbers (11-18, 21-28, 31-38, 41-48)
export const FDI_TOOTH_NUMBERS = [
    // Upper Right (Quadrant 1)
    '18', '17', '16', '15', '14', '13', '12', '11',
    // Upper Left (Quadrant 2)
    '21', '22', '23', '24', '25', '26', '27', '28',
    // Lower Left (Quadrant 3)
    '38', '37', '36', '35', '34', '33', '32', '31',
    // Lower Right (Quadrant 4)
    '41', '42', '43', '44', '45', '46', '47', '48',
];

// Universal Numbering System (1-32) - US standard
export const UNIVERSAL_TOOTH_NUMBERS = [
    // Upper (1-16, right to left)
    '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16',
    // Lower (17-32, left to right)
    '32', '31', '30', '29', '28', '27', '26', '25', '24', '23', '22', '21', '20', '19', '18', '17',
];

// Mapping between FDI and Universal numbering
export const FDI_TO_UNIVERSAL: Record<string, string> = {
    '18': '1', '17': '2', '16': '3', '15': '4', '14': '5', '13': '6', '12': '7', '11': '8',
    '21': '9', '22': '10', '23': '11', '24': '12', '25': '13', '26': '14', '27': '15', '28': '16',
    '38': '17', '37': '18', '36': '19', '35': '20', '34': '21', '33': '22', '32': '23', '31': '24',
    '41': '25', '42': '26', '43': '27', '44': '28', '45': '29', '46': '30', '47': '31', '48': '32',
};

export const UNIVERSAL_TO_FDI: Record<string, string> = Object.fromEntries(
    Object.entries(FDI_TO_UNIVERSAL).map(([fdi, universal]) => [universal, fdi])
);

export type NumberingSystem = 'FDI' | 'Universal';

export function convertToothNumber(toothNumber: string, from: NumberingSystem, to: NumberingSystem): string {
    if (from === to) return toothNumber;
    if (from === 'FDI' && to === 'Universal') {
        return FDI_TO_UNIVERSAL[toothNumber] || toothNumber;
    }
    if (from === 'Universal' && to === 'FDI') {
        return UNIVERSAL_TO_FDI[toothNumber] || toothNumber;
    }
    return toothNumber;
}

export function getDisplayToothNumber(fdiNumber: string, system: NumberingSystem): string {
    return system === 'Universal' ? FDI_TO_UNIVERSAL[fdiNumber] || fdiNumber : fdiNumber;
}

// Interfaces
export interface IToothCondition {
    _id?: mongoose.Types.ObjectId;
    type: ToothConditionType;
    surfaces: ToothSurface[];
    severity: Severity;
    status: ConditionStatus;
    relatedTreatmentId?: mongoose.Types.ObjectId;
    relatedAppointmentId?: mongoose.Types.ObjectId;
    addedBy: mongoose.Types.ObjectId;
    addedAt: Date;
    notes?: string;
}

export interface IToothRecord {
    toothNumber: string;
    status: ToothStatus;
    conditions: IToothCondition[];
    notes?: string;
}

export interface IDentalChart extends Document {
    _id: mongoose.Types.ObjectId;
    patientId: mongoose.Types.ObjectId;
    teeth: IToothRecord[];
    lastUpdatedBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

// Schemas
const ToothConditionSchema = new Schema<IToothCondition>(
    {
        type: {
            type: String,
            enum: Object.values(ToothConditionType),
            required: [true, 'Condition type is required'],
        },
        surfaces: {
            type: [String],
            enum: ['M', 'D', 'O', 'B', 'L', 'I'],
            default: [],
        },
        severity: {
            type: String,
            enum: Object.values(Severity),
            default: Severity.MILD,
        },
        status: {
            type: String,
            enum: Object.values(ConditionStatus),
            default: ConditionStatus.EXISTING,
        },
        relatedTreatmentId: {
            type: Schema.Types.ObjectId,
            ref: 'TreatmentRecord',
        },
        relatedAppointmentId: {
            type: Schema.Types.ObjectId,
            ref: 'Appointment',
        },
        addedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Added by user is required'],
        },
        addedAt: {
            type: Date,
            default: Date.now,
            required: true,
        },
        notes: {
            type: String,
            trim: true,
        },
    },
    { _id: true }
);

const ToothRecordSchema = new Schema<IToothRecord>(
    {
        toothNumber: {
            type: String,
            required: [true, 'Tooth number is required'],
            validate: {
                validator: function (v: string) {
                    return FDI_TOOTH_NUMBERS.includes(v);
                },
                message: (props) => `${props.value} is not a valid FDI tooth number`,
            },
        },
        status: {
            type: String,
            enum: Object.values(ToothStatus),
            default: ToothStatus.PRESENT,
        },
        conditions: {
            type: [ToothConditionSchema],
            default: [],
        },
        notes: {
            type: String,
            trim: true,
        },
    },
    { _id: false }
);

const DentalChartSchema = new Schema<IDentalChart>(
    {
        patientId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Patient is required'],
            unique: true,
        },
        teeth: {
            type: [ToothRecordSchema],
            default: [],
        },
        lastUpdatedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Last updated by user is required'],
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for efficient querying
DentalChartSchema.index({ patientId: 1 });

// Static method to initialize a new chart with all teeth
DentalChartSchema.statics.initializeChart = function (
    patientId: mongoose.Types.ObjectId,
    userId: mongoose.Types.ObjectId
): IDentalChart {
    const teeth: IToothRecord[] = FDI_TOOTH_NUMBERS.map((toothNumber) => ({
        toothNumber,
        status: ToothStatus.PRESENT,
        conditions: [],
    }));

    return new this({
        patientId,
        teeth,
        lastUpdatedBy: userId,
    });
};

// Instance method to get a specific tooth
DentalChartSchema.methods.getTooth = function (toothNumber: string): IToothRecord | undefined {
    return this.teeth.find((t: IToothRecord) => t.toothNumber === toothNumber);
};

// Instance method to update a tooth
DentalChartSchema.methods.updateTooth = function (
    toothNumber: string,
    updates: Partial<IToothRecord>
): boolean {
    const toothIndex = this.teeth.findIndex((t: IToothRecord) => t.toothNumber === toothNumber);
    if (toothIndex === -1) return false;

    Object.assign(this.teeth[toothIndex], updates);
    return true;
};

// Instance method to add a condition to a tooth
DentalChartSchema.methods.addConditionToTooth = function (
    toothNumber: string,
    condition: Omit<IToothCondition, '_id' | 'addedAt'>
): boolean {
    const toothIndex = this.teeth.findIndex((t: IToothRecord) => t.toothNumber === toothNumber);
    if (toothIndex === -1) return false;

    this.teeth[toothIndex].conditions.push({
        ...condition,
        addedAt: new Date(),
    });
    return true;
};

// Helper functions
export function getConditionColor(condition: IToothCondition): string {
    // Color based on condition status
    switch (condition.status) {
        case ConditionStatus.PLANNED:
            return '#22c55e'; // Green
        case ConditionStatus.TREATED:
            return '#3b82f6'; // Blue
        case ConditionStatus.EXISTING:
            // Color based on type for existing conditions
            switch (condition.type) {
                case ToothConditionType.ABSCESS:
                case ToothConditionType.DECAY:
                case ToothConditionType.CAVITY:
                case ToothConditionType.FRACTURE:
                    return '#ef4444'; // Red - active problems
                case ToothConditionType.PERIODONTITIS:
                case ToothConditionType.GINGIVITIS:
                case ToothConditionType.SENSITIVITY:
                case ToothConditionType.WEAR:
                    return '#f97316'; // Orange - moderate problems
                default:
                    return '#f97316'; // Orange default for existing
            }
        default:
            return '#6b7280'; // Gray
    }
}

export function getToothColor(tooth: IToothRecord): string {
    if (tooth.status === ToothStatus.MISSING) return '#9ca3af'; // Gray for missing
    if (tooth.status === ToothStatus.IMPACTED || tooth.status === ToothStatus.UNERUPTED) {
        return '#d1d5db'; // Lighter gray
    }

    // Check for active conditions
    const activeConditions = tooth.conditions.filter(
        (c) => c.status === ConditionStatus.EXISTING
    );
    if (activeConditions.length > 0) {
        // Return color of most severe condition
        const severeCondition = activeConditions.find((c) => c.severity === Severity.SEVERE);
        if (severeCondition) return getConditionColor(severeCondition);
        return getConditionColor(activeConditions[0]);
    }

    // Check for treated conditions
    const treatedConditions = tooth.conditions.filter(
        (c) => c.status === ConditionStatus.TREATED
    );
    if (treatedConditions.length > 0) return '#3b82f6'; // Blue for treated

    // Check for planned conditions
    const plannedConditions = tooth.conditions.filter(
        (c) => c.status === ConditionStatus.PLANNED
    );
    if (plannedConditions.length > 0) return '#22c55e'; // Green for planned

    return '#ffffff'; // White for healthy
}

export function getConditionLabel(type: ToothConditionType): string {
    const labels: Record<ToothConditionType, string> = {
        [ToothConditionType.CAVITY]: 'Cavity',
        [ToothConditionType.FILLING]: 'Filling',
        [ToothConditionType.CROWN]: 'Crown',
        [ToothConditionType.BRIDGE]: 'Bridge',
        [ToothConditionType.IMPLANT]: 'Implant',
        [ToothConditionType.ROOT_CANAL]: 'Root Canal',
        [ToothConditionType.EXTRACTION]: 'Extraction',
        [ToothConditionType.VENEER]: 'Veneer',
        [ToothConditionType.SEALANT]: 'Sealant',
        [ToothConditionType.FRACTURE]: 'Fracture',
        [ToothConditionType.ABSCESS]: 'Abscess',
        [ToothConditionType.PERIODONTITIS]: 'Periodontitis',
        [ToothConditionType.GINGIVITIS]: 'Gingivitis',
        [ToothConditionType.DECAY]: 'Decay',
        [ToothConditionType.WEAR]: 'Wear',
        [ToothConditionType.SENSITIVITY]: 'Sensitivity',
        [ToothConditionType.OTHER]: 'Other',
    };
    return labels[type] || type;
}

export function getSurfaceLabel(surface: ToothSurface): string {
    const labels: Record<ToothSurface, string> = {
        M: 'Mesial',
        D: 'Distal',
        O: 'Occlusal',
        B: 'Buccal',
        L: 'Lingual',
        I: 'Incisal',
    };
    return labels[surface];
}

export function getToothName(toothNumber: string): string {
    // Tooth names based on FDI numbering
    const quadrant = parseInt(toothNumber.charAt(0));
    const position = parseInt(toothNumber.charAt(1));

    const positions: Record<number, string> = {
        1: 'Central Incisor',
        2: 'Lateral Incisor',
        3: 'Canine',
        4: 'First Premolar',
        5: 'Second Premolar',
        6: 'First Molar',
        7: 'Second Molar',
        8: 'Third Molar (Wisdom)',
    };

    const quadrants: Record<number, string> = {
        1: 'Upper Right',
        2: 'Upper Left',
        3: 'Lower Left',
        4: 'Lower Right',
    };

    return `${quadrants[quadrant]} ${positions[position]}`;
}

interface IDentalChartModel extends Model<IDentalChart> {
    initializeChart(patientId: mongoose.Types.ObjectId, userId: mongoose.Types.ObjectId): IDentalChart;
}

const DentalChart: IDentalChartModel =
    (mongoose.models.DentalChart as IDentalChartModel) ||
    mongoose.model<IDentalChart, IDentalChartModel>('DentalChart', DentalChartSchema);

export default DentalChart;
