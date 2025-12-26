// Shared types used across client and server components
// Keep this file free of any server-side imports (mongoose, etc.)

export enum UserRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    ADMIN = 'ADMIN',
    FRONT_DESK = 'FRONT_DESK',
    USER = 'USER',
}

export enum AppointmentStatus {
    SCHEDULED = 'Scheduled',
    CONFIRMED = 'Confirmed',
    CHECKED_IN = 'Checked-In',
    IN_TREATMENT = 'In Treatment',
    COMPLETED = 'Completed',
    CANCELLED = 'Cancelled',
    NO_SHOW = 'No-Show',
}

export enum PaymentMode {
    CASH = 'CASH',
    ONLINE = 'ONLINE',
}

export interface UserInfo {
    id: string;
    name: string;
    mobileNumber: string;
    countryCode: string;
    role: UserRole;
}

export interface AppointmentInfo {
    _id: string;
    patientId: string | { name: string; mobileNumber: string; countryCode?: string };
    appointmentDateTime: string;
    status: AppointmentStatus;
    treatmentType: string;
    feeAmount?: number;
    notes?: string;
}
