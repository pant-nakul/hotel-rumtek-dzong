import mongoose, { Schema, Document, Model } from 'mongoose';

export enum ServiceOrderStatus {
    PENDING = 'Pending',
    PREPARING = 'Preparing',
    DELIVERED = 'Delivered',
    CANCELLED = 'Cancelled',
}

export enum ServiceCategory {
    FOOD = 'Food & Beverage',
    LAUNDRY = 'Laundry',
    HOUSEKEEPING = 'Housekeeping',
    MINIBAR = 'Mini Bar',
    SPA = 'Spa & Wellness',
    OTHER = 'Other',
}

export interface IOrderItem {
    name: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export interface IRoomServiceOrder extends Document {
    _id: mongoose.Types.ObjectId;
    orderNumber: string;

    reservationId: mongoose.Types.ObjectId;
    guestId: mongoose.Types.ObjectId;
    roomNumber: string;

    items: IOrderItem[];

    category: ServiceCategory;

    status: ServiceOrderStatus;

    specialInstructions?: string;

    pricing: {
        subtotal: number;
        taxes: number;
        serviceCharge: number;
        totalAmount: number;
    };

    billedToRoom: boolean;
    paymentId?: mongoose.Types.ObjectId;

    orderedAt: Date;
    deliveredAt?: Date;

    createdBy: mongoose.Types.ObjectId;

    createdAt: Date;
    updatedAt: Date;
}

// Counter for order numbers
const ServiceOrderCounterSchema = new Schema({
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 }
});

const ServiceOrderCounter = mongoose.models.ServiceOrderCounter ||
    mongoose.model('ServiceOrderCounter', ServiceOrderCounterSchema);

const OrderItemSchema = new Schema({
    name: { type: String, required: true },
    description: { type: String },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 }
}, { _id: false });

const RoomServiceOrderSchema = new Schema<IRoomServiceOrder>(
    {
        orderNumber: {
            type: String,
            unique: true,
        },
        reservationId: {
            type: Schema.Types.ObjectId,
            ref: 'Reservation',
            required: [true, 'Reservation is required'],
        },
        guestId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Guest is required'],
        },
        roomNumber: {
            type: String,
            required: [true, 'Room number is required'],
            trim: true,
        },
        items: {
            type: [OrderItemSchema],
            default: [],
        },
        category: {
            type: String,
            enum: Object.values(ServiceCategory),
            default: ServiceCategory.FOOD,
        },
        status: {
            type: String,
            enum: Object.values(ServiceOrderStatus),
            default: ServiceOrderStatus.PENDING,
        },
        specialInstructions: {
            type: String,
            trim: true,
        },
        pricing: {
            subtotal: { type: Number, default: 0, min: 0 },
            taxes: { type: Number, default: 0, min: 0 },
            serviceCharge: { type: Number, default: 0, min: 0 },
            totalAmount: { type: Number, default: 0, min: 0 }
        },
        billedToRoom: {
            type: Boolean,
            default: true,
        },
        paymentId: {
            type: Schema.Types.ObjectId,
            ref: 'Payment',
        },
        orderedAt: {
            type: Date,
            default: Date.now,
        },
        deliveredAt: {
            type: Date,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Pre-save hook to generate order number
RoomServiceOrderSchema.pre('save', async function () {
    if (!this.orderNumber) {
        const counter = await ServiceOrderCounter.findByIdAndUpdate(
            { _id: 'serviceOrderNumber' },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );
        const year = new Date().getFullYear();
        this.orderNumber = `ORD-${year}-${String(counter.seq).padStart(6, '0')}`;
    }

    // Calculate totals
    if (this.items && this.items.length > 0) {
        this.pricing.subtotal = this.items.reduce((sum, item) => sum + item.totalPrice, 0);
        this.pricing.taxes = Math.round(this.pricing.subtotal * 0.05 * 100) / 100; // 5% tax
        this.pricing.serviceCharge = Math.round(this.pricing.subtotal * 0.1 * 100) / 100; // 10% service
        this.pricing.totalAmount = this.pricing.subtotal + this.pricing.taxes + this.pricing.serviceCharge;
    }
});

// Indexes
RoomServiceOrderSchema.index({ orderNumber: 1 });
RoomServiceOrderSchema.index({ reservationId: 1 });
RoomServiceOrderSchema.index({ guestId: 1 });
RoomServiceOrderSchema.index({ roomNumber: 1 });
RoomServiceOrderSchema.index({ status: 1 });
RoomServiceOrderSchema.index({ category: 1 });
RoomServiceOrderSchema.index({ orderedAt: 1 });

const RoomServiceOrder: Model<IRoomServiceOrder> =
    mongoose.models.RoomServiceOrder || mongoose.model<IRoomServiceOrder>('RoomServiceOrder', RoomServiceOrderSchema);

export default RoomServiceOrder;
export { ServiceOrderCounter };
