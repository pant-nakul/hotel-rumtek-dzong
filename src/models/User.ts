import mongoose, { Schema, Document, Model } from 'mongoose';

export enum UserRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    ADMIN = 'ADMIN',
    FRONT_DESK = 'FRONT_DESK', // Also known as RECEPTIONIST in hotel context
    USER = 'USER', // Also known as GUEST in hotel context
}

// Aliases for hotel terminology (use these in new hotel-specific code)
export const RECEPTIONIST = UserRole.FRONT_DESK;
export const GUEST = UserRole.USER;

export enum Gender {
    MALE = 'Male',
    FEMALE = 'Female',
    OTHER = 'Other',
}

export interface IUser extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    mobileNumber: string;
    countryCode: string;
    email?: string;
    address?: string;
    dateOfBirth?: Date;
    gender?: Gender;
    role: UserRole;
    passwordHash: string;
    isActive: boolean;
    mustResetPassword: boolean;
    resetPasswordToken?: string;
    resetPasswordExpires?: Date;
    createdAt: Date;
    updatedAt: Date;
    createdBy?: mongoose.Types.ObjectId;
    lastModifiedBy?: mongoose.Types.ObjectId;
}

const UserSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },
        mobileNumber: {
            type: String,
            required: [true, 'Mobile number is required'],
            unique: true,
            trim: true,
            validate: {
                validator: function (v: string) {
                    return /^\d{10}$/.test(v);
                },
                message: 'Mobile number must be exactly 10 digits'
            }
        },
        countryCode: {
            type: String,
            default: '+91',
            trim: true,
        },
        email: {
            type: String,
            sparse: true,
            lowercase: true,
            trim: true,
        },
        role: {
            type: String,
            enum: Object.values(UserRole),
            default: UserRole.USER,
        },
        address: {
            type: String,
            trim: true,
        },
        dateOfBirth: {
            type: Date,
        },
        gender: {
            type: String,
            enum: Object.values(Gender),
        },
        passwordHash: {
            type: String,
            required: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        mustResetPassword: {
            type: Boolean,
            default: false,
        },
        resetPasswordToken: String,
        resetPasswordExpires: Date,
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        lastModifiedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    {
        timestamps: true,
    }
);

// Index for role lookup (email is already indexed via unique: true)
UserSchema.index({ role: 1 });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
