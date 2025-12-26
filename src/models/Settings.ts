import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISettings extends Document {
    gstin?: string;
    gstRate?: number;
    createdAt: Date;
    updatedAt: Date;
    lastModifiedBy?: mongoose.Types.ObjectId;
}

const SettingsSchema = new Schema<ISettings>(
    {
        gstin: {
            type: String,
            trim: true,
            uppercase: true,
        },
        gstRate: {
            type: Number,
            min: 0,
            max: 100,
        },
        lastModifiedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        }
    },
    {
        timestamps: true,
    }
);

// We generally only need one settings document, but no strict enforcement here other than application logic
const Settings: Model<ISettings> = mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);

export default Settings;
