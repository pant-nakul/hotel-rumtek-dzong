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
    country: string;
    pincode: string;
}

// Hotel timings subdocument
interface IHotelTimings {
    checkIn: string;
    checkOut: string;
    frontDesk: string;
}

// Policies subdocument
interface IPolicies {
    cancellation: string;
    pets: string;
    smoking: string;
    children: string;
    payment: string;
}

// Hotel section
interface IHotelSection {
    name: VisibleField<string>;
    tagline: VisibleField<string>;
    fullName: VisibleField<string>;
    description: VisibleField<string>;
    starRating: VisibleField<number>;
    phone: VisibleField<string>;
    email: VisibleField<string>;
    whatsapp: VisibleField<string>;
    address: VisibleField<IAddress>;
    fullAddress: VisibleField<string>;
    mapUrl: VisibleField<string>;
    mapEmbed: VisibleField<string>;
    timings: VisibleField<IHotelTimings>;
    parking: VisibleField<string>;
    policies: VisibleField<IPolicies>;
}

// Manager section (replaces Doctor)
interface IManagerSection {
    name: VisibleField<string>;
    firstName: VisibleField<string>;
    lastName: VisibleField<string>;
    title: VisibleField<string>;
    designation: VisibleField<string>;
    experience: VisibleField<string>;
    bio: VisibleField<string>;
    philosophy: VisibleField<string>;
    expertise: VisibleField<string[]>;
    approach: VisibleField<string>;
    imageUrl: VisibleField<string>;
}

// Images section
interface IImagesSection {
    heroImage: VisibleField<string>;
    logo: VisibleField<string>;
    gallery: {
        url: string;
        caption: string;
        visible: boolean;
    }[];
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
    twitter: VisibleField<string>;
    tripadvisor: VisibleField<string>;
    whatsapp: VisibleField<string>;
}

// Hero section
interface IHeroSection {
    headline: VisibleField<string>;
    subheadline: VisibleField<string>;
    ctaPrimary: VisibleField<string>;
    ctaSecondary: VisibleField<string>;
    backgroundImage: VisibleField<string>;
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

// Amenity item
interface IAmenityItem {
    name: string;
    description: string;
    icon: string;
    category: string;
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

// Main Hotel document interface
export interface IHotel extends Document {
    hotel: IHotelSection;
    manager: IManagerSection;
    images: IImagesSection;
    navigation: INavItem[];
    social: ISocialSection;
    hero: IHeroSection;
    whyChooseUs: IWhyChooseUsItem[];
    intro: IIntroSection;
    amenities: IAmenityItem[];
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
const visibleNumberField = (defaultVal: number = 0) => visibleFieldSchema(Number, defaultVal);
const visibleArrayField = () => visibleFieldSchema([String], []);

// Address schema
const AddressSchema = new Schema({
    line1: { type: String, default: '' },
    line2: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    country: { type: String, default: 'India' },
    pincode: { type: String, default: '' }
}, { _id: false });

// Hotel Timings schema
const HotelTimingsSchema = new Schema({
    checkIn: { type: String, default: '14:00' },
    checkOut: { type: String, default: '11:00' },
    frontDesk: { type: String, default: '24 Hours' }
}, { _id: false });

// Policies schema
const PoliciesSchema = new Schema({
    cancellation: { type: String, default: 'Free cancellation up to 24 hours before check-in' },
    pets: { type: String, default: 'Pets are not allowed' },
    smoking: { type: String, default: 'Smoking is not permitted inside rooms' },
    children: { type: String, default: 'Children of all ages are welcome' },
    payment: { type: String, default: 'Cash, Cards, and UPI accepted' }
}, { _id: false });

// Hotel section schema
const HotelSectionSchema = new Schema({
    name: visibleStringField(),
    tagline: visibleStringField(),
    fullName: visibleStringField(),
    description: visibleStringField(),
    starRating: visibleNumberField(4),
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
        value: { type: HotelTimingsSchema, default: () => ({}) },
        visible: { type: Boolean, default: true }
    },
    parking: visibleStringField(),
    policies: {
        value: { type: PoliciesSchema, default: () => ({}) },
        visible: { type: Boolean, default: true }
    }
}, { _id: false });

// Manager section schema
const ManagerSectionSchema = new Schema({
    name: visibleStringField(),
    firstName: visibleStringField(),
    lastName: visibleStringField(),
    title: visibleStringField(),
    designation: visibleStringField(),
    experience: visibleStringField(),
    bio: visibleStringField(),
    philosophy: visibleStringField(),
    expertise: visibleArrayField(),
    approach: visibleStringField(),
    imageUrl: visibleStringField()
}, { _id: false });

// Gallery item schema
const GalleryItemSchema = new Schema({
    url: { type: String, default: '' },
    caption: { type: String, default: '' },
    visible: { type: Boolean, default: true }
}, { _id: false });

// Images section schema
const ImagesSectionSchema = new Schema({
    heroImage: visibleStringField(),
    logo: visibleStringField(),
    gallery: { type: [GalleryItemSchema], default: [] }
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
    twitter: visibleStringField(),
    tripadvisor: visibleStringField(),
    whatsapp: visibleStringField()
}, { _id: false });

// Hero section schema
const HeroSectionSchema = new Schema({
    headline: visibleStringField(),
    subheadline: visibleStringField(),
    ctaPrimary: visibleStringField(),
    ctaSecondary: visibleStringField(),
    backgroundImage: visibleStringField()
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

// Amenity item schema
const AmenityItemSchema = new Schema({
    name: { type: String, required: true },
    description: { type: String, default: '' },
    icon: { type: String, required: true },
    category: { type: String, default: 'General' },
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

// Main Hotel schema
const HotelSchema = new Schema<IHotel>({
    hotel: { type: HotelSectionSchema, default: () => ({}) },
    manager: { type: ManagerSectionSchema, default: () => ({}) },
    images: { type: ImagesSectionSchema, default: () => ({}) },
    navigation: { type: [NavItemSchema], default: [] },
    social: { type: SocialSectionSchema, default: () => ({}) },
    hero: { type: HeroSectionSchema, default: () => ({}) },
    whyChooseUs: { type: [WhyChooseUsItemSchema], default: [] },
    intro: { type: IntroSectionSchema, default: () => ({}) },
    amenities: { type: [AmenityItemSchema], default: [] },
    auditLog: { type: [AuditEntrySchema], default: [] }
}, {
    timestamps: true
});

// Singleton pattern - ensure only one hotel document exists
HotelSchema.statics.getHotel = async function () {
    let hotel = await this.findOne();
    if (!hotel) {
        hotel = await this.create({});
    }
    return hotel;
};

const Hotel: Model<IHotel> = mongoose.models.Hotel || mongoose.model<IHotel>('Hotel', HotelSchema);

export default Hotel;
