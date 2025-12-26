import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRoomType extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    slug: string;
    description: string;
    shortDescription: string;

    capacity: {
        adults: number;
        children: number;
        maxOccupancy: number;
    };

    size: {
        value: number;
        unit: 'sqft' | 'sqm';
    };

    bedType: 'single' | 'double' | 'twin' | 'king' | 'queen';
    numberOfBeds: number;

    pricing: {
        basePrice: number;
        currency: string;
        taxPercent: number;
        extraPersonCharge: number;
    };

    amenities: string[];
    images: string[];  // Public URLs

    totalRooms: number;
    availableRooms: number;

    isActive: boolean;
    displayOrder: number;

    createdAt: Date;
    updatedAt: Date;
}

const RoomTypeSchema = new Schema<IRoomType>(
    {
        name: {
            type: String,
            required: [true, 'Room type name is required'],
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
        capacity: {
            adults: { type: Number, default: 2, min: 1 },
            children: { type: Number, default: 1, min: 0 },
            maxOccupancy: { type: Number, default: 3, min: 1 }
        },
        size: {
            value: { type: Number, default: 250 },
            unit: { type: String, enum: ['sqft', 'sqm'], default: 'sqft' }
        },
        bedType: {
            type: String,
            enum: ['single', 'double', 'twin', 'king', 'queen'],
            default: 'double'
        },
        numberOfBeds: {
            type: Number,
            default: 1,
            min: 1
        },
        pricing: {
            basePrice: { type: Number, required: true, min: 0 },
            currency: { type: String, default: 'INR' },
            taxPercent: { type: Number, default: 18, min: 0 },
            extraPersonCharge: { type: Number, default: 500, min: 0 }
        },
        amenities: {
            type: [String],
            default: ['AC', 'WiFi', 'TV', 'Attached Bathroom']
        },
        images: {
            type: [String],
            default: []
        },
        totalRooms: {
            type: Number,
            default: 1,
            min: 1
        },
        availableRooms: {
            type: Number,
            default: 1,
            min: 0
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
RoomTypeSchema.pre('save', function () {
    if (this.isModified('name') || !this.slug) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
});

RoomTypeSchema.index({ name: 1 });
RoomTypeSchema.index({ slug: 1 });
RoomTypeSchema.index({ isActive: 1 });
RoomTypeSchema.index({ displayOrder: 1 });

const RoomType: Model<IRoomType> =
    mongoose.models.RoomType || mongoose.model<IRoomType>('RoomType', RoomTypeSchema);

export default RoomType;
