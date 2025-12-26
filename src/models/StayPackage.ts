import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStayPackage extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    slug: string;
    description: string;
    shortDescription: string;

    inclusions: {
        name: string;
        description: string;
        value: number;
    }[];

    validFrom: Date;
    validUntil: Date;

    pricing: {
        basePrice: number;
        perNightPrice: number;
        minNights: number;
        maxNights: number;
        currency: string;
    };

    applicableRoomTypes: mongoose.Types.ObjectId[];

    termsAndConditions: string;

    images: string[];  // Public URLs

    isActive: boolean;
    displayOrder: number;

    createdAt: Date;
    updatedAt: Date;
}

const InclusionSchema = new Schema({
    name: { type: String, required: true },
    description: { type: String, default: '' },
    value: { type: Number, default: 0 }
}, { _id: false });

const StayPackageSchema = new Schema<IStayPackage>(
    {
        name: {
            type: String,
            required: [true, 'Package name is required'],
            unique: true,
            trim: true,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        description: {
            type: String,
            default: '',
            trim: true,
        },
        shortDescription: {
            type: String,
            default: '',
            trim: true,
        },
        inclusions: {
            type: [InclusionSchema],
            default: [],
        },
        validFrom: {
            type: Date,
            required: [true, 'Valid from date is required'],
        },
        validUntil: {
            type: Date,
            required: [true, 'Valid until date is required'],
        },
        pricing: {
            basePrice: { type: Number, required: true, min: 0 },
            perNightPrice: { type: Number, default: 0, min: 0 },
            minNights: { type: Number, default: 1, min: 1 },
            maxNights: { type: Number, default: 30, min: 1 },
            currency: { type: String, default: 'INR' }
        },
        applicableRoomTypes: [{
            type: Schema.Types.ObjectId,
            ref: 'RoomType'
        }],
        termsAndConditions: {
            type: String,
            default: '',
            trim: true,
        },
        images: {
            type: [String],
            default: []
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        displayOrder: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true,
    }
);

// Pre-save hook to generate slug
StayPackageSchema.pre('save', function () {
    if (this.isModified('name') || !this.slug) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
});

StayPackageSchema.index({ name: 1 });
StayPackageSchema.index({ slug: 1 });
StayPackageSchema.index({ isActive: 1 });
StayPackageSchema.index({ validFrom: 1, validUntil: 1 });

const StayPackage: Model<IStayPackage> =
    mongoose.models.StayPackage || mongoose.model<IStayPackage>('StayPackage', StayPackageSchema);

export default StayPackage;
