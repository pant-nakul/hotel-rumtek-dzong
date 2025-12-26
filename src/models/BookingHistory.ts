import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBookingHistory extends Document {
    _id: mongoose.Types.ObjectId;
    guestId: mongoose.Types.ObjectId;
    reservationId: mongoose.Types.ObjectId;

    roomTypeBooked: string;
    roomNumber: string;

    checkInDate: Date;
    checkOutDate: Date;
    numberOfNights: number;

    guestCount: {
        adults: number;
        children: number;
    };

    totalAmount: number;
    paymentStatus: 'paid' | 'partial' | 'unpaid' | 'refunded';

    serviceOrders: mongoose.Types.ObjectId[];

    guestFeedbackId?: mongoose.Types.ObjectId;

    notes?: string;

    createdAt: Date;
    updatedAt: Date;
}

const BookingHistorySchema = new Schema<IBookingHistory>(
    {
        guestId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Guest is required'],
        },
        reservationId: {
            type: Schema.Types.ObjectId,
            ref: 'Reservation',
            required: [true, 'Reservation is required'],
        },
        roomTypeBooked: {
            type: String,
            required: true,
            trim: true,
        },
        roomNumber: {
            type: String,
            required: true,
            trim: true,
        },
        checkInDate: {
            type: Date,
            required: true,
        },
        checkOutDate: {
            type: Date,
            required: true,
        },
        numberOfNights: {
            type: Number,
            required: true,
            min: 1,
        },
        guestCount: {
            adults: { type: Number, default: 1, min: 1 },
            children: { type: Number, default: 0, min: 0 }
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        paymentStatus: {
            type: String,
            enum: ['paid', 'partial', 'unpaid', 'refunded'],
            default: 'unpaid',
        },
        serviceOrders: [{
            type: Schema.Types.ObjectId,
            ref: 'RoomServiceOrder'
        }],
        guestFeedbackId: {
            type: Schema.Types.ObjectId,
            ref: 'Feedback',
        },
        notes: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
BookingHistorySchema.index({ guestId: 1 });
BookingHistorySchema.index({ reservationId: 1 });
BookingHistorySchema.index({ checkInDate: 1 });
BookingHistorySchema.index({ checkOutDate: 1 });

const BookingHistory: Model<IBookingHistory> =
    mongoose.models.BookingHistory || mongoose.model<IBookingHistory>('BookingHistory', BookingHistorySchema);

export default BookingHistory;
