// Types for hotel data
export interface VisibleField<T> {
    value: T;
    visible: boolean;
}

export interface IAddress {
    line1: string;
    line2: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
}

export interface IHotelTimings {
    checkIn: string;
    checkOut: string;
    frontDesk: string;
}

export interface IPolicies {
    cancellation: string;
    pets: string;
    smoking: string;
    children: string;
    payment: string;
}

export interface IHotelSection {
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

export interface IManagerSection {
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

export interface IImagesSection {
    heroImage: VisibleField<string>;
    logo: VisibleField<string>;
    gallery: Array<{
        url: string;
        caption: string;
        visible: boolean;
    }>;
}

export interface INavItem {
    label: string;
    href: string;
    visible: boolean;
}

export interface ISocialSection {
    facebook: VisibleField<string>;
    instagram: VisibleField<string>;
    twitter: VisibleField<string>;
    tripadvisor: VisibleField<string>;
    whatsapp: VisibleField<string>;
}

export interface IHeroSection {
    headline: VisibleField<string>;
    subheadline: VisibleField<string>;
    ctaPrimary: VisibleField<string>;
    ctaSecondary: VisibleField<string>;
    backgroundImage: VisibleField<string>;
}

export interface IWhyChooseUsItem {
    title: string;
    description: string;
    icon: string;
    visible: boolean;
}

export interface IIntroSection {
    title: VisibleField<string>;
    content: VisibleField<string>;
}

export interface IAmenityItem {
    name: string;
    description: string;
    icon: string;
    category: string;
    visible: boolean;
}

export interface IHotelData {
    _id: string;
    hotel: IHotelSection;
    manager: IManagerSection;
    images: IImagesSection;
    navigation: INavItem[];
    social: ISocialSection;
    hero: IHeroSection;
    whyChooseUs: IWhyChooseUsItem[];
    intro: IIntroSection;
    amenities: IAmenityItem[];
}

/**
 * Fetch hotel data from the API (server-side)
 * Uses Next.js fetch caching for optimal performance
 */
export async function getHotelData(): Promise<IHotelData | null> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
        const response = await fetch(`${baseUrl}/api/hotel`, {
            next: {
                revalidate: 3600, // Cache for 1 hour
                tags: ['hotel-data']
            }
        });

        if (!response.ok) {
            console.error('Failed to fetch hotel data:', response.status);
            return null;
        }

        const result = await response.json();
        return result.data as IHotelData;
    } catch (error) {
        console.error('Error fetching hotel data:', error);
        return null;
    }
}

/**
 * Extract raw value from a VisibleField (ignores visibility flag)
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
 * Extract raw hotel section (all values, ignoring visibility)
 */
export function extractRawHotelSection(hotel: IHotelSection) {
    return {
        name: extractValue(hotel.name),
        tagline: extractValue(hotel.tagline),
        fullName: extractValue(hotel.fullName),
        description: extractValue(hotel.description),
        starRating: extractValue(hotel.starRating),
        phone: extractValue(hotel.phone),
        email: extractValue(hotel.email),
        whatsapp: extractValue(hotel.whatsapp),
        address: extractValue(hotel.address),
        fullAddress: extractValue(hotel.fullAddress),
        mapUrl: extractValue(hotel.mapUrl),
        mapEmbed: extractValue(hotel.mapEmbed),
        timings: extractValue(hotel.timings),
        parking: extractValue(hotel.parking),
        policies: extractValue(hotel.policies),
    };
}

/**
 * Extract raw manager section (all values, ignoring visibility)
 */
export function extractRawManagerSection(manager: IManagerSection) {
    return {
        name: extractValue(manager.name),
        firstName: extractValue(manager.firstName),
        lastName: extractValue(manager.lastName),
        title: extractValue(manager.title),
        designation: extractValue(manager.designation),
        experience: extractValue(manager.experience),
        bio: extractValue(manager.bio),
        philosophy: extractValue(manager.philosophy),
        expertise: extractValue(manager.expertise),
        approach: extractValue(manager.approach),
        imageUrl: extractValue(manager.imageUrl),
    };
}

/**
 * Extract raw social section (all values, ignoring visibility)
 */
export function extractRawSocialSection(social: ISocialSection) {
    return {
        facebook: extractValue(social.facebook),
        instagram: extractValue(social.instagram),
        twitter: extractValue(social.twitter),
        tripadvisor: extractValue(social.tripadvisor),
        whatsapp: extractValue(social.whatsapp),
    };
}

/**
 * Extract raw hero section (all values, ignoring visibility)
 */
export function extractRawHeroSection(hero: IHeroSection) {
    return {
        headline: extractValue(hero.headline),
        subheadline: extractValue(hero.subheadline),
        ctaPrimary: extractValue(hero.ctaPrimary),
        ctaSecondary: extractValue(hero.ctaSecondary),
        backgroundImage: extractValue(hero.backgroundImage),
    };
}
