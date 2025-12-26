import mongoose, { Schema, Document, Model } from 'mongoose';

export enum ReservationStatus {
    PENDING = 'Pending',
    CONFIRMED = 'Confirmed',
    CHECKED_IN = 'Checked-In',
    CHECKED_OUT = 'Checked-Out',
    CANCELLED = 'Cancelled',
    NO_SHOW = 'No-Show',
}

export enum BookingSource {
    WEBSITE = 'Website',
    WALKIN = 'Walk-in',
    PHONE = 'Phone',
    OTA = 'OTA',
    CORPORATE = 'Corporate',
}

export interface IReservation extends Document {
    _id: mongoose.Types.ObjectId;
    reservationNumber: string;

    guestId: mongoose.Types.ObjectId;
    roomTypeId: mongoose.Types.ObjectId;
    assignedRoomNumber?: string;

    checkInDate: Date;
    checkOutDate: Date;
    numberOfNights: number;

    guests: {
        adults: number;
        children: number;
        names: string[];
    };

    status: ReservationStatus;

    specialRequests?: string;

    pricing: {
        roomCharges: number;
        taxes: number;
        serviceCharges: number;
        discounts: number;
        totalAmount: number;
    };

    payment: {
        status: 'pending' | 'partial' | 'paid' | 'refunded';
        advanceAmount: number;
        balanceAmount: number;
    };

    source: BookingSource;

    actualCheckIn?: Date;
    actualCheckOut?: Date;

    createdBy: mongoose.Types.ObjectId;
    lastModifiedBy: mongoose.Types.ObjectId;

    reminderSent: boolean;

    createdAt: Date;
    updatedAt: Date;
}

// Counter for reservation numbers
const CounterSchema = new Schema({
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 }
});

const Counter = mongoose.models.Counter || mongoose.model('Counter', CounterSchema);

const ReservationSchema = new Schema<IReservation>(
    {
        reservationNumber: {
            type: String,
            unique: true,
        },
        guestId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Guest is required'],
        },
        roomTypeId: {
            type: Schema.Types.ObjectId,
            ref: 'RoomType',
            required: [true, 'Room type is required'],
        },
        assignedRoomNumber: {
            type: String,
            trim: true,
        },
        checkInDate: {
            type: Date,
            required: [true, 'Check-in date is required'],
        },
        checkOutDate: {
            type: Date,
            required: [true, 'Check-out date is required'],
        },
        numberOfNights: {
            type: Number,
            default: 1,
            min: 1,
        },
        guests: {
            adults: { type: Number, default: 1, min: 1 },
            children: { type: Number, default: 0, min: 0 },
            names: { type: [String], default: [] }
        },
        status: {
            type: String,
            enum: Object.values(ReservationStatus),
            default: ReservationStatus.PENDING,
        },
        specialRequests: {
            type: String,
            trim: true,
        },
        pricing: {
            roomCharges: { type: Number, default: 0, min: 0 },
            taxes: { type: Number, default: 0, min: 0 },
            serviceCharges: { type: Number, default: 0, min: 0 },
            discounts: { type: Number, default: 0, min: 0 },
            totalAmount: { type: Number, default: 0, min: 0 }
        },
        payment: {
            status: {
                type: String,
                enum: ['pending', 'partial', 'paid', 'refunded'],
                default: 'pending'
            },
            advanceAmount: { type: Number, default: 0, min: 0 },
            balanceAmount: { type: Number, default: 0, min: 0 }
        },
        source: {
            type: String,
            enum: Object.values(BookingSource),
            default: BookingSource.WEBSITE,
        },
        actualCheckIn: {
            type: Date,
        },
        actualCheckOut: {
            type: Date,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        lastModifiedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        reminderSent: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Pre-save hook to generate reservation number and calculate nights
ReservationSchema.pre('save', async function () {
    // Generate reservation number
    if (!this.reservationNumber) {
        const counter = await Counter.findByIdAndUpdate(
            { _id: 'reservationNumber' },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );
        const year = new Date().getFullYear();
        this.reservationNumber = `RES-${year}-${String(counter.seq).padStart(6, '0')}`;
    }

    // Calculate number of nights
    if (this.checkInDate && this.checkOutDate) {
        const diffTime = Math.abs(this.checkOutDate.getTime() - this.checkInDate.getTime());
        this.numberOfNights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    // Calculate balance amount
    if (this.pricing && this.payment) {
        this.payment.balanceAmount = this.pricing.totalAmount - this.payment.advanceAmount;
    }
});

// Indexes
ReservationSchema.index({ reservationNumber: 1 });
ReservationSchema.index({ checkInDate: 1 });
ReservationSchema.index({ checkOutDate: 1 });
ReservationSchema.index({ status: 1 });
ReservationSchema.index({ guestId: 1 });
ReservationSchema.index({ roomTypeId: 1 });
ReservationSchema.index({ createdBy: 1 });

const Reservation: Model<IReservation> =
    mongoose.models.Reservation || mongoose.model<IReservation>('Reservation', ReservationSchema);

export default Reservation;
export { Counter };
