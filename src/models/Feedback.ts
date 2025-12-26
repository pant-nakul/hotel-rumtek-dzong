import mongoose, { Schema, Document, Model } from 'mongoose';

// Enums
export enum FeedbackStatus {
    PENDING = 'pending',
    REVIEWED = 'reviewed',
    PUBLISHED = 'published',
    ARCHIVED = 'archived',
}

// Interfaces
export interface IRatings {
    overall: number;
    cleanliness: number;
    waitTime: number;
    staffBehavior: number;
    treatmentExplanation: number;
    valueForMoney: number;
}

export interface IFeedback extends Document {
    _id: mongoose.Types.ObjectId;
    feedbackNumber: string;
    patientId: mongoose.Types.ObjectId;
    appointmentId: mongoose.Types.ObjectId;
    dentistId: mongoose.Types.ObjectId;

    ratings: IRatings;

    npsScore: number; // 0-10 (How likely to recommend?)

    feedback: string; // Open text feedback

    wouldRecommend: boolean;
    visitAgain: boolean;

    publishConsent: boolean; // Can show on website
    isPublished: boolean;
    publishedAt?: Date;

    adminResponse?: string;
    adminRespondedAt?: Date;
    adminRespondedBy?: mongoose.Types.ObjectId;

    status: FeedbackStatus;

    submittedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

// Schemas
const RatingsSchema = new Schema<IRatings>(
    {
        overall: {
            type: Number,
            required: [true, 'Overall rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
        cleanliness: {
            type: Number,
            required: [true, 'Cleanliness rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
        waitTime: {
            type: Number,
            required: [true, 'Wait time rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
        staffBehavior: {
            type: Number,
            required: [true, 'Staff behavior rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
        treatmentExplanation: {
            type: Number,
            required: [true, 'Treatment explanation rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
        valueForMoney: {
            type: Number,
            required: [true, 'Value for money rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
    },
    { _id: false }
);

const FeedbackSchema = new Schema<IFeedback>(
    {
        feedbackNumber: {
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
            required: [true, 'Appointment is required'],
        },
        dentistId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Dentist is required'],
        },
        ratings: {
            type: RatingsSchema,
            required: [true, 'Ratings are required'],
        },
        npsScore: {
            type: Number,
            required: [true, 'NPS score is required'],
            min: [0, 'NPS score must be at least 0'],
            max: [10, 'NPS score cannot exceed 10'],
        },
        feedback: {
            type: String,
            trim: true,
            default: '',
        },
        wouldRecommend: {
            type: Boolean,
            default: false,
        },
        visitAgain: {
            type: Boolean,
            default: false,
        },
        publishConsent: {
            type: Boolean,
            default: false,
        },
        isPublished: {
            type: Boolean,
            default: false,
        },
        publishedAt: {
            type: Date,
        },
        adminResponse: {
            type: String,
            trim: true,
        },
        adminRespondedAt: {
            type: Date,
        },
        adminRespondedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        status: {
            type: String,
            enum: Object.values(FeedbackStatus),
            default: FeedbackStatus.PENDING,
        },
        submittedAt: {
            type: Date,
            required: [true, 'Submitted date is required'],
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for efficient querying
FeedbackSchema.index({ feedbackNumber: 1 });
FeedbackSchema.index({ patientId: 1 });
FeedbackSchema.index({ appointmentId: 1 }, { unique: true }); // One feedback per appointment
FeedbackSchema.index({ dentistId: 1 });
FeedbackSchema.index({ status: 1 });
FeedbackSchema.index({ isPublished: 1 });
FeedbackSchema.index({ 'ratings.overall': -1 });
FeedbackSchema.index({ npsScore: -1 });
FeedbackSchema.index({ submittedAt: -1 });
FeedbackSchema.index({ createdAt: -1 });

const Feedback: Model<IFeedback> =
    mongoose.models.Feedback || mongoose.model<IFeedback>('Feedback', FeedbackSchema);

export default Feedback;

// Helper function to generate feedback number
export async function generateFeedbackNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await Feedback.countDocuments();
    return `FB-${year}-${String(count + 1).padStart(6, '0')}`;
}

// Helper function to calculate NPS category
export function getNPSCategory(npsScore: number): 'promoter' | 'passive' | 'detractor' {
    if (npsScore >= 9) return 'promoter';
    if (npsScore >= 7) return 'passive';
    return 'detractor';
}

// Helper function to calculate average rating
export function calculateAverageRating(ratings: IRatings): number {
    const values = Object.values(ratings);
    return Number((values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(1));
}
