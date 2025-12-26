"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    IClinicData,
    IClinicSection,
    IDoctorSection,
    ISocialSection,
    IHeroSection,
    IIntroSection,
    INavItem,
    IWhyChooseUsItem,
    IClinicFeatureItem,
    VisibleField,
    IRawClinicSection,
    IRawDoctorSection,
    IRawSocialSection,
    IRawHeroSection,
    IRawIntroSection,
    IAddress,
    ITimings
} from '@/lib/clinicTypes';

interface ClinicContextValue {
    data: IClinicData | null;
    loading: boolean;
    error: string | null;
    // Helper functions
    extractValue: <T>(field: VisibleField<T>) => T;
    isVisible: <T>(field: VisibleField<T>) => boolean;
    getVisibleValue: <T>(field: VisibleField<T>) => T | undefined;
    // Quick accessors for common data (with visibility applied)
    getVisibleNavigation: () => INavItem[];
    getVisibleWhyChooseUs: () => IWhyChooseUsItem[];
    getVisibleClinicFeatures: () => IClinicFeatureItem[];
}

const ClinicContext = createContext<ClinicContextValue | undefined>(undefined);

interface ClinicProviderProps {
    children: ReactNode;
    initialData?: IClinicData | null;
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

export function ClinicProvider({ children, initialData }: ClinicProviderProps) {
    const [data, setData] = useState<IClinicData | null>(initialData ?? null);
    const [loading, setLoading] = useState(!initialData);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // If we have initial data, don't fetch
        if (initialData) {
            setData(initialData);
            setLoading(false);
            return;
        }

        // Fetch clinic data
        const fetchData = async () => {
            try {
                const response = await fetch('/api/clinic');
                if (!response.ok) {
                    throw new Error('Failed to fetch clinic data');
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

    // Helper to get visible clinic features
    const getVisibleClinicFeatures = (): IClinicFeatureItem[] => {
        if (!data) return [];
        return data.clinicFeatures.filter(item => item.visible);
    };

    const value: ClinicContextValue = {
        data,
        loading,
        error,
        extractValue,
        isVisible,
        getVisibleValue,
        getVisibleNavigation,
        getVisibleWhyChooseUs,
        getVisibleClinicFeatures,
    };

    return (
        <ClinicContext.Provider value={value}>
            {children}
        </ClinicContext.Provider>
    );
}

/**
 * Hook to access clinic data in client components
 */
export function useClinicData(): ClinicContextValue {
    const context = useContext(ClinicContext);
    if (context === undefined) {
        throw new Error('useClinicData must be used within a ClinicProvider');
    }
    return context;
}

/**
 * Hook with fallback for components that may render outside provider
 */
export function useClinicDataSafe(): ClinicContextValue | null {
    return useContext(ClinicContext) ?? null;
}
