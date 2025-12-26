import {
    IClinicData,
    VisibleField,
    IClinicSection,
    IDoctorSection,
    ISocialSection,
    IHeroSection,
    IIntroSection,
    IRawClinicSection,
    IRawDoctorSection,
    IRawSocialSection,
    IRawHeroSection,
    IRawIntroSection,
    IAddress,
    ITimings
} from './clinicTypes';

const CLINIC_API_URL = process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/api/clinic`
    : '/api/clinic';

/**
 * Fetch clinic data from the API (server-side)
 * Uses Next.js fetch caching for optimal performance
 */
export async function getClinicData(): Promise<IClinicData | null> {
    try {
        // For server components, use absolute URL
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
        const response = await fetch(`${baseUrl}/api/clinic`, {
            next: {
                revalidate: 3600, // Cache for 1 hour
                tags: ['clinic-data'] // Tag for on-demand revalidation
            }
        });

        if (!response.ok) {
            console.error('Failed to fetch clinic data:', response.status);
            return null;
        }

        const result = await response.json();
        return result.data as IClinicData;
    } catch (error) {
        console.error('Error fetching clinic data:', error);
        return null;
    }
}

/**
 * Extract raw value from a VisibleField (ignores visibility flag)
 * Use this for Prescriptions and Invoices where all data should always show
 */
export function extractValue<T>(field: VisibleField<T>): T {
    return field?.value ?? ('' as unknown as T);
}

/**
 * Check if a VisibleField is visible
 */
export function isVisible<T>(field: VisibleField<T>): boolean {
    return field?.visible ?? true;
}

/**
 * Get value only if visible, otherwise return undefined
 * Use this for landing pages where visibility should be respected
 */
export function getVisibleValue<T>(field: VisibleField<T>): T | undefined {
    if (!field || !field.visible) return undefined;
    return field.value;
}

/**
 * Get value with fallback if not visible
 */
export function getVisibleValueOrDefault<T>(field: VisibleField<T>, defaultValue: T): T {
    if (!field || !field.visible) return defaultValue;
    return field.value;
}

/**
 * Extract raw clinic section (all values, ignoring visibility)
 * For Prescriptions and Invoices
 */
export function extractRawClinicSection(clinic: IClinicSection): IRawClinicSection {
    return {
        name: extractValue(clinic.name),
        tagline: extractValue(clinic.tagline),
        fullName: extractValue(clinic.fullName),
        description: extractValue(clinic.description),
        phone: extractValue(clinic.phone),
        email: extractValue(clinic.email),
        whatsapp: extractValue(clinic.whatsapp),
        address: extractValue(clinic.address) as IAddress,
        fullAddress: extractValue(clinic.fullAddress),
        mapUrl: extractValue(clinic.mapUrl),
        mapEmbed: extractValue(clinic.mapEmbed),
        timings: extractValue(clinic.timings) as ITimings,
        parking: extractValue(clinic.parking),
    };
}

/**
 * Extract raw doctor section (all values, ignoring visibility)
 * For Prescriptions and Invoices
 */
export function extractRawDoctorSection(doctor: IDoctorSection): IRawDoctorSection {
    return {
        name: extractValue(doctor.name),
        firstName: extractValue(doctor.firstName),
        lastName: extractValue(doctor.lastName),
        title: extractValue(doctor.title),
        degrees: extractValue(doctor.degrees),
        designation: extractValue(doctor.designation),
        dciId: extractValue(doctor.dciId),
        experience: extractValue(doctor.experience),
        bio: extractValue(doctor.bio),
        philosophy: extractValue(doctor.philosophy),
        specializations: extractValue(doctor.specializations),
        approach: extractValue(doctor.approach),
    };
}

/**
 * Extract raw social section (all values, ignoring visibility)
 */
export function extractRawSocialSection(social: ISocialSection): IRawSocialSection {
    return {
        facebook: extractValue(social.facebook),
        instagram: extractValue(social.instagram),
        whatsapp: extractValue(social.whatsapp),
    };
}

/**
 * Extract raw hero section (all values, ignoring visibility)
 */
export function extractRawHeroSection(hero: IHeroSection): IRawHeroSection {
    return {
        headline: extractValue(hero.headline),
        subheadline: extractValue(hero.subheadline),
        ctaPrimary: extractValue(hero.ctaPrimary),
        ctaSecondary: extractValue(hero.ctaSecondary),
    };
}

/**
 * Extract raw intro section (all values, ignoring visibility)
 */
export function extractRawIntroSection(intro: IIntroSection): IRawIntroSection {
    return {
        title: extractValue(intro.title),
        content: extractValue(intro.content),
    };
}
