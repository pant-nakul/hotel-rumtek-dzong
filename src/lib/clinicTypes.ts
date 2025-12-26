/**
 * TypeScript types for Clinic data structure from /api/clinic
 * These mirror the Clinic mongoose model with VisibleField wrappers
 */

// Generic visibility wrapper for fields
export interface VisibleField<T> {
    value: T;
    visible: boolean;
}

// Address subdocument
export interface IAddress {
    line1: string;
    line2: string;
    city: string;
    state: string;
    pincode: string;
}

// Timings subdocument
export interface ITimings {
    weekdays: string;
    saturday: string;
    sunday: string;
}

// Clinic section
export interface IClinicSection {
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
export interface IDoctorSection {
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
export interface INavItem {
    label: string;
    href: string;
    visible: boolean;
}

// Social section
export interface ISocialSection {
    facebook: VisibleField<string>;
    instagram: VisibleField<string>;
    whatsapp: VisibleField<string>;
}

// Hero section
export interface IHeroSection {
    headline: VisibleField<string>;
    subheadline: VisibleField<string>;
    ctaPrimary: VisibleField<string>;
    ctaSecondary: VisibleField<string>;
}

// Why Choose Us item
export interface IWhyChooseUsItem {
    title: string;
    description: string;
    icon: string;
    visible: boolean;
}

// Intro section
export interface IIntroSection {
    title: VisibleField<string>;
    content: VisibleField<string>;
}

// Clinic Features item
export interface IClinicFeatureItem {
    text: string;
    visible: boolean;
}

// Main Clinic data interface (API response)
export interface IClinicData {
    _id: string;
    clinic: IClinicSection;
    doctor: IDoctorSection;
    navigation: INavItem[];
    social: ISocialSection;
    hero: IHeroSection;
    whyChooseUs: IWhyChooseUsItem[];
    intro: IIntroSection;
    clinicFeatures: IClinicFeatureItem[];
    createdAt: string;
    updatedAt: string;
}

// Helper type to extract raw value from VisibleField
export type ExtractValue<T> = T extends VisibleField<infer U> ? U : T;

// Raw data types (without visibility wrappers) for Prescriptions/Invoices
export interface IRawClinicSection {
    name: string;
    tagline: string;
    fullName: string;
    description: string;
    phone: string;
    email: string;
    whatsapp: string;
    address: IAddress;
    fullAddress: string;
    mapUrl: string;
    mapEmbed: string;
    timings: ITimings;
    parking: string;
}

export interface IRawDoctorSection {
    name: string;
    firstName: string;
    lastName: string;
    title: string;
    degrees: string;
    designation: string;
    dciId: string;
    experience: string;
    bio: string;
    philosophy: string;
    specializations: string[];
    approach: string;
}

export interface IRawSocialSection {
    facebook: string;
    instagram: string;
    whatsapp: string;
}

export interface IRawHeroSection {
    headline: string;
    subheadline: string;
    ctaPrimary: string;
    ctaSecondary: string;
}

export interface IRawIntroSection {
    title: string;
    content: string;
}
