"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    IHotelData,
    INavItem,
    IWhyChooseUsItem,
    IAmenityItem,
    VisibleField,
} from '@/lib/hotelApi';

interface HotelContextValue {
    data: IHotelData | null;
    loading: boolean;
    error: string | null;
    // Helper functions
    extractValue: <T>(field: VisibleField<T>) => T;
    isVisible: <T>(field: VisibleField<T>) => boolean;
    getVisibleValue: <T>(field: VisibleField<T>) => T | undefined;
    // Quick accessors for common data (with visibility applied)
    getVisibleNavigation: () => INavItem[];
    getVisibleWhyChooseUs: () => IWhyChooseUsItem[];
    getVisibleAmenities: () => IAmenityItem[];
}

const HotelContext = createContext<HotelContextValue | undefined>(undefined);

interface HotelProviderProps {
    children: ReactNode;
    initialData?: IHotelData | null;
}

/**
 * Extract raw value from a VisibleField (ignores visibility flag)
 */
function extractValue<T>(field: VisibleField<T>): T {
    return field?.value ?? ('' as unknown as T);
}

/**
 * Check if a VisibleField is visible
 */
function isVisible<T>(field: VisibleField<T>): boolean {
    return field?.visible ?? true;
}

/**
 * Get value only if visible, otherwise return undefined
 */
function getVisibleValue<T>(field: VisibleField<T>): T | undefined {
    if (!field || !field.visible) return undefined;
    return field.value;
}

export function HotelProvider({ children, initialData }: HotelProviderProps) {
    const [data, setData] = useState<IHotelData | null>(initialData ?? null);
    const [loading, setLoading] = useState(!initialData);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // If we have initial data, don't fetch
        if (initialData) {
            setData(initialData);
            setLoading(false);
            return;
        }

        // Fetch hotel data
        const fetchData = async () => {
            try {
                const response = await fetch('/api/hotel');
                if (!response.ok) {
                    throw new Error('Failed to fetch hotel data');
                }
                const result = await response.json();
                setData(result.data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [initialData]);

    // Helper to get visible navigation items
    const getVisibleNavigation = (): INavItem[] => {
        if (!data) return [];
        return data.navigation.filter(item => item.visible);
    };

    // Helper to get visible why choose us items
    const getVisibleWhyChooseUs = (): IWhyChooseUsItem[] => {
        if (!data) return [];
        return data.whyChooseUs.filter(item => item.visible);
    };

    // Helper to get visible amenities
    const getVisibleAmenities = (): IAmenityItem[] => {
        if (!data) return [];
        return data.amenities.filter(item => item.visible);
    };

    const value: HotelContextValue = {
        data,
        loading,
        error,
        extractValue,
        isVisible,
        getVisibleValue,
        getVisibleNavigation,
        getVisibleWhyChooseUs,
        getVisibleAmenities,
    };

    return (
        <HotelContext.Provider value={value}>
            {children}
        </HotelContext.Provider>
    );
}

/**
 * Hook to access hotel data in client components
 */
export function useHotelData(): HotelContextValue {
    const context = useContext(HotelContext);
    if (context === undefined) {
        throw new Error('useHotelData must be used within a HotelProvider');
    }
    return context;
}

/**
 * Hook with fallback for components that may render outside provider
 */
export function useHotelDataSafe(): HotelContextValue | null {
    return useContext(HotelContext) ?? null;
}
