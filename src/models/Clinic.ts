import mongoose, { Schema, Document, Model } from 'mongoose';

// Visibility wrapper type for fields
interface VisibleField<T> {
    value: T;
    visible: boolean;
}

// Address subdocument
interface IAddress {
    line1: string;
    line2: string;
    city: string;
    state: string;
    pincode: string;
}

// Timings subdocument
interface ITimings {
    weekdays: string;
    saturday: string;
    sunday: string;
}

// Clinic section
interface IClinicSection {
    name: VisibleField<string>;
    tagline: VisibleField<string>;
    fullName: VisibleField<string>;
    description: VisibleField<string>;
    phone: VisibleField<string>;
    email: VisibleField<string>;
    whatsapp: VisibleField<string>;
    address: VisibleField<IAddress>;
    fullAddress: VisibleField<string>;
    mapUrl: VisibleField<string>;
    mapEmbed: VisibleField<string>;
    timings: VisibleField<ITimings>;
    parking: VisibleField<string>;
}

// Doctor section
interface IDoctorSection {
    name: VisibleField<string>;
    firstName: VisibleField<string>;
    lastName: VisibleField<string>;
    title: VisibleField<string>;
    degrees: VisibleField<string>;
    designation: VisibleField<string>;
    dciId: VisibleField<string>;
    experience: VisibleField<string>;
    bio: VisibleField<string>;
    philosophy: VisibleField<string>;
    specializations: VisibleField<string[]>;
    approach: VisibleField<string>;
}

// Navigation item
interface INavItem {
    label: string;
    href: string;
    visible: boolean;
}

// Social section
interface ISocialSection {
    facebook: VisibleField<string>;
    instagram: VisibleField<string>;
    whatsapp: VisibleField<string>;
}

// Hero section
interface IHeroSection {
    headline: VisibleField<string>;
    subheadline: VisibleField<string>;
    ctaPrimary: VisibleField<string>;
    ctaSecondary: VisibleField<string>;
}

// Why Choose Us item
interface IWhyChooseUsItem {
    title: string;
    description: string;
    icon: string;
    visible: boolean;
}

// Intro section
interface IIntroSection {
    title: VisibleField<string>;
    content: VisibleField<string>;
}

// Clinic Features item
interface IClinicFeatureItem {
    text: string;
    visible: boolean;
}

// Audit log entry
interface IAuditEntry {
    userId: mongoose.Types.ObjectId;
    userName: string;
    action: string;
    section: string;
    timestamp: Date;
    changes?: Record<string, unknown>;
}

// Main Clinic document interface
export interface IClinic extends Document {
    clinic: IClinicSection;
    doctor: IDoctorSection;
    navigation: INavItem[];
    social: ISocialSection;
    hero: IHeroSection;
    whyChooseUs: IWhyChooseUsItem[];
    intro: IIntroSection;
    clinicFeatures: IClinicFeatureItem[];
    auditLog: IAuditEntry[];
    createdAt: Date;
    updatedAt: Date;
}

// Visible field schema helper
const visibleFieldSchema = (type: unknown, defaultValue?: unknown) => ({
    value: { type, default: defaultValue },
    visible: { type: Boolean, default: true }
});

const visibleStringField = () => visibleFieldSchema(String, '');
const visibleArrayField = () => visibleFieldSchema([String], []);

// Address schema
const AddressSchema = new Schema({
    line1: { type: String, default: '' },
    line2: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pincode: { type: String, default: '' }
}, { _id: false });

// Timings schema
const TimingsSchema = new Schema({
    weekdays: { type: String, default: '' },
    saturday: { type: String, default: '' },
    sunday: { type: String, default: '' }
}, { _id: false });

// Clinic section schema
const ClinicSectionSchema = new Schema({
    name: visibleStringField(),
    tagline: visibleStringField(),
    fullName: visibleStringField(),
    description: visibleStringField(),
    phone: visibleStringField(),
    email: visibleStringField(),
    whatsapp: visibleStringField(),
    address: {
        value: { type: AddressSchema, default: () => ({}) },
        visible: { type: Boolean, default: true }
    },
    fullAddress: visibleStringField(),
    mapUrl: visibleStringField(),
    mapEmbed: visibleStringField(),
    timings: {
        value: { type: TimingsSchema, default: () => ({}) },
        visible: { type: Boolean, default: true }
    },
    parking: visibleStringField()
}, { _id: false });

// Doctor section schema
const DoctorSectionSchema = new Schema({
    name: visibleStringField(),
    firstName: visibleStringField(),
    lastName: visibleStringField(),
    title: visibleStringField(),
    degrees: visibleStringField(),
    designation: visibleStringField(),
    dciId: visibleStringField(),
    experience: visibleStringField(),
    bio: visibleStringField(),
    philosophy: visibleStringField(),
    specializations: visibleArrayField(),
    approach: visibleStringField()
}, { _id: false });

// Navigation item schema
const NavItemSchema = new Schema({
    label: { type: String, required: true },
    href: { type: String, required: true },
    visible: { type: Boolean, default: true }
}, { _id: false });

// Social section schema
const SocialSectionSchema = new Schema({
    facebook: visibleStringField(),
    instagram: visibleStringField(),
    whatsapp: visibleStringField()
}, { _id: false });

// Hero section schema
const HeroSectionSchema = new Schema({
    headline: visibleStringField(),
    subheadline: visibleStringField(),
    ctaPrimary: visibleStringField(),
    ctaSecondary: visibleStringField()
}, { _id: false });

// Why Choose Us item schema
const WhyChooseUsItemSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, required: true },
    visible: { type: Boolean, default: true }
}, { _id: false });

// Intro section schema
const IntroSectionSchema = new Schema({
    title: visibleStringField(),
    content: visibleStringField()
}, { _id: false });

// Clinic feature item schema
const ClinicFeatureItemSchema = new Schema({
    text: { type: String, required: true },
    visible: { type: Boolean, default: true }
}, { _id: false });

// Audit log entry schema
const AuditEntrySchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    action: { type: String, required: true },
    section: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    changes: { type: Schema.Types.Mixed }
}, { _id: false });

// Main Clinic schema
const ClinicSchema = new Schema<IClinic>({
    clinic: { type: ClinicSectionSchema, default: () => ({}) },
    doctor: { type: DoctorSectionSchema, default: () => ({}) },
    navigation: { type: [NavItemSchema], default: [] },
    social: { type: SocialSectionSchema, default: () => ({}) },
    hero: { type: HeroSectionSchema, default: () => ({}) },
    whyChooseUs: { type: [WhyChooseUsItemSchema], default: [] },
    intro: { type: IntroSectionSchema, default: () => ({}) },
    clinicFeatures: { type: [ClinicFeatureItemSchema], default: [] },
    auditLog: { type: [AuditEntrySchema], default: [] }
}, {
    timestamps: true
});

// Singleton pattern - ensure only one clinic document exists
ClinicSchema.statics.getClinic = async function () {
    let clinic = await this.findOne();
    if (!clinic) {
        clinic = await this.create({});
    }
    return clinic;
};

const Clinic: Model<IClinic> = mongoose.models.Clinic || mongoose.model<IClinic>('Clinic', ClinicSchema);

export default Clinic;
