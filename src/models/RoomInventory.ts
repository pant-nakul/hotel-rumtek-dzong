import mongoose, { Schema, Document, Model } from 'mongoose';

export enum RoomStatus {
    AVAILABLE = 'Available',
    OCCUPIED = 'Occupied',
    MAINTENANCE = 'Maintenance',
    CLEANING = 'Cleaning',
    BLOCKED = 'Blocked',
}

export interface IRoomInventory extends Document {
    _id: mongoose.Types.ObjectId;
    roomNumber: string;
    floor: number;

    roomTypeId: mongoose.Types.ObjectId;

    status: RoomStatus;

    currentReservationId?: mongoose.Types.ObjectId;

    features: string[];

    lastCleaned?: Date;
    lastMaintenance?: Date;

    notes?: string;

    isActive: boolean;

    createdAt: Date;
    updatedAt: Date;
}

const RoomInventorySchema = new Schema<IRoomInventory>(
    {
        roomNumber: {
            type: String,
            required: [true, 'Room number is required'],
            unique: true,
            trim: true,
        },
        floor: {
            type: Number,
            required: [true, 'Floor number is required'],
            min: 0,
        },
        roomTypeId: {
            type: Schema.Types.ObjectId,
            ref: 'RoomType',
            required: [true, 'Room type is required'],
        },
        status: {
            type: String,
            enum: Object.values(RoomStatus),
            default: RoomStatus.AVAILABLE,
        },
        currentReservationId: {
            type: Schema.Types.ObjectId,
            ref: 'Reservation',
        },
        features: {
            type: [String],
            default: [],
        },
        lastCleaned: {
            type: Date,
        },
        lastMaintenance: {
            type: Date,
        },
        notes: {
            type: String,
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
RoomInventorySchema.index({ roomNumber: 1 });
RoomInventorySchema.index({ floor: 1 });
RoomInventorySchema.index({ roomTypeId: 1 });
RoomInventorySchema.index({ status: 1 });
RoomInventorySchema.index({ isActive: 1 });

const RoomInventory: Model<IRoomInventory> =
    mongoose.models.RoomInventory || mongoose.model<IRoomInventory>('RoomInventory', RoomInventorySchema);

export default RoomInventory;
