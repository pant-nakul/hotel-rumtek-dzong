# SmileSure Advanced Clinic Features - Product Requirements Document

**Version**: 1.0  
**Date**: December 23, 2024  
**Branch**: `advanced-clinic`

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current State Analysis](#2-current-state-analysis)
3. [Clinical & Treatment Management](#3-clinical--treatment-management)
4. [Patient Experience](#4-patient-experience)
5. [Scheduling & Calendar](#5-scheduling--calendar)
6. [Financial & Inventory](#6-financial--inventory)
7. [Staff & Operations](#7-staff--operations)
8. [Communication & Marketing](#8-communication--marketing)
9. [Technical Architecture](#9-technical-architecture)
10. [Implementation Roadmap](#10-implementation-roadmap)

---

## 1. Executive Summary

This document outlines comprehensive feature enhancements for the SmileSure Dental Clinic Management System. The proposed features are designed to transform the current appointment and payment management system into a full-fledged dental practice management solution that handles clinical workflows, patient engagement, scheduling optimization, financial operations, staff management, and marketing automation.

### 1.1 Goals

- **Improve Clinical Efficiency**: Streamline treatment planning and documentation
- **Enhance Patient Experience**: Provide modern, convenient patient interactions
- **Optimize Scheduling**: Maximize chair utilization and reduce no-shows
- **Strengthen Financial Control**: Complete financial visibility and automation
- **Empower Staff**: Tools for better coordination and productivity
- **Drive Growth**: Automated marketing and patient retention systems

### 1.2 Success Metrics

| Metric | Target |
|--------|--------|
| Appointment No-Show Rate | Reduce by 40% |
| Average Check-in Time | Under 2 minutes |
| Patient Retention Rate | Increase by 25% |
| Revenue Per Chair/Day | Increase by 20% |
| Staff Productivity | Increase by 30% |
| Patient Satisfaction Score | Above 4.5/5 |

---

## 2. Current State Analysis

### 2.1 Existing Features

| Module | Features |
|--------|----------|
| **Admin Portal** | Dashboard, Appointments, Patients, Payments, Invitations, Front Desk Users, Treatment Types, Settings, Analytics |
| **Front Desk Portal** | Dashboard, Appointments, Create Appointment, Patients, Invite Patient, Profile |
| **Patient Portal** | Dashboard, Appointments, Book Appointment, Profile |
| **Data Models** | User, Appointment, Payment, TreatmentType, Invitation, Settings |

### 2.2 Technology Stack

- **Frontend**: Next.js 16.1.0 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, MongoDB with Mongoose
- **Authentication**: NextAuth.js
- **Integrations**: Vapi (Voice AI Booking)

### 2.3 Gaps to Address

- No clinical documentation (charts, treatment history)
- Limited patient engagement (no reminders, feedback)
- Basic scheduling (no dentist availability, recurring appointments)
- Minimal financial features (no EMI, insurance, inventory)
- No staff scheduling or lab tracking
- No automated marketing or referral programs


### 2.4 Architecture and Design Decisions
- UI should be consistent with existing design
- proper validations are in place both at frontend and backend
- proper error handling is in place
- proper logging is in place
- proper documentation is in place
- proper toast notification based feedback on api request completion
- proper loading states are in place
- proper pagination is implemented with option to change page size in tabular data
- proper search functionality is implemented
- proper sorting functionality is implemented
- proper filtering functionality is implemented
- proper modal dialogs are implemented/confirmation dialogs for deletion or cancellation related actions
- proper responsive design is implemented for web and mobile
- proper accessibility support is implemented



---

## 3. Clinical & Treatment Management

### 3.1 Treatment Plans

**Purpose**: Enable dentists to create comprehensive, multi-visit treatment plans for complex procedures.

#### 3.1.1 Features

| Feature | Description |
|---------|-------------|
| **Plan Creation** | Create treatment plans with multiple phases and visits |
| **Cost Estimation** | Auto-calculate total cost based on selected treatments |
| **Patient Consent** | Digital consent forms with e-signature |
| **Progress Tracking** | Visual progress indicator for plan completion |
| **Plan Templates** | Pre-built templates for common procedures |
| **Plan Sharing** | Share plan with patient via email/WhatsApp |

#### 3.1.2 Data Model: `TreatmentPlan`

```typescript
interface TreatmentPlan {
  _id: ObjectId;
  patientId: ObjectId;           // Reference to User
  dentistId: ObjectId;           // Reference to User (Doctor)
  name: string;                  // e.g., "Complete Root Canal Treatment"
  description: string;
  status: 'draft' | 'proposed' | 'accepted' | 'in-progress' | 'completed' | 'cancelled';
  
  phases: TreatmentPhase[];
  
  totalEstimatedCost: number;
  totalActualCost: number;
  currency: string;              // "INR"
  
  consentForm: {
    signed: boolean;
    signedAt?: Date;
    signatureUrl?: string;
    ipAddress?: string;
  };
  
  notes: string;
  attachments: string[];         // URLs to documents
  
  validUntil: Date;              // Plan expiry date
  createdAt: Date;
  updatedAt: Date;
}

interface TreatmentPhase {
  _id: ObjectId;
  name: string;                  // e.g., "Phase 1: Root Canal"
  description: string;
  order: number;
  status: 'pending' | 'in-progress' | 'completed' | 'skipped';
  
  treatments: PhaseTreatment[];
  
  estimatedDuration: number;     // in days
  scheduledAppointments: ObjectId[];
  
  completedAt?: Date;
}

interface PhaseTreatment {
  treatmentTypeId: ObjectId;
  treatmentName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  totalPrice: number;
  toothNumbers: string[];        // e.g., ["11", "12", "21"]
}
```

#### 3.1.3 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/treatment-plans` | List all plans (with filters) |
| GET | `/api/treatment-plans/:id` | Get plan details |
| POST | `/api/treatment-plans` | Create new plan |
| PUT | `/api/treatment-plans/:id` | Update plan |
| PUT | `/api/treatment-plans/:id/status` | Update plan status |
| POST | `/api/treatment-plans/:id/consent` | Record consent signature |
| DELETE | `/api/treatment-plans/:id` | Delete/archive plan |

#### 3.1.4 UI Pages

| Page | Path | Description |
|------|------|-------------|
| Plan List | `/admin/treatment-plans` | View all treatment plans |
| Create Plan | `/admin/treatment-plans/new` | Create new treatment plan |
| Plan Details | `/admin/treatment-plans/:id` | View/edit plan details |
| Patient View | `/user/treatment-plans/:id` | Patient views their plan |

---

### 3.2 Dental Charts (Odontogram)

**Purpose**: Interactive visual representation of a patient's dental condition and treatment history per tooth.

#### 3.2.1 Features

| Feature | Description |
|---------|-------------|
| **Interactive Chart** | Click on any tooth to view/add conditions |
| **Tooth Surfaces** | Track conditions by surface (Mesial, Distal, Occlusal, Buccal, Lingual) |
| **Condition Marking** | Mark cavities, fillings, crowns, implants, missing teeth, etc. |
| **Color Coding** | Visual indicators for conditions (red=problem, blue=treated, gray=missing) |
| **History Log** | Chronological history of all entries per tooth |
| **Print/Export** | Generate printable dental chart reports |

#### 3.2.2 Data Model: `DentalChart`

```typescript
interface DentalChart {
  _id: ObjectId;
  patientId: ObjectId;
  
  teeth: ToothRecord[];
  
  lastUpdatedBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

interface ToothRecord {
  toothNumber: string;           // Universal numbering: "1"-"32" or FDI: "11"-"48"
  status: 'present' | 'missing' | 'impacted' | 'unerupted';
  
  conditions: ToothCondition[];
  
  notes: string;
}

interface ToothCondition {
  _id: ObjectId;
  type: ToothConditionType;
  surfaces: ('M' | 'D' | 'O' | 'B' | 'L' | 'I')[];  // Surfaces affected
  severity: 'mild' | 'moderate' | 'severe';
  status: 'existing' | 'treated' | 'planned';
  
  relatedTreatmentId?: ObjectId;
  relatedAppointmentId?: ObjectId;
  
  addedBy: ObjectId;
  addedAt: Date;
  notes: string;
}

type ToothConditionType = 
  | 'cavity' | 'filling' | 'crown' | 'bridge' | 'implant'
  | 'root_canal' | 'extraction' | 'veneer' | 'sealant'
  | 'fracture' | 'abscess' | 'periodontitis' | 'gingivitis'
  | 'decay' | 'wear' | 'sensitivity' | 'other';
```

#### 3.2.3 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patients/:id/dental-chart` | Get patient's dental chart |
| PUT | `/api/patients/:id/dental-chart` | Update dental chart |
| POST | `/api/patients/:id/dental-chart/tooth/:toothNum/condition` | Add condition to tooth |
| DELETE | `/api/dental-chart/condition/:id` | Remove condition |

---

### 3.3 Treatment History

**Purpose**: Comprehensive timeline of all treatments and procedures performed on a patient.

#### 3.3.1 Features

| Feature | Description |
|---------|-------------|
| **Timeline View** | Chronological display of all treatments |
| **Detailed Records** | Treatment details, notes, attachments |
| **Filtering** | Filter by date range, treatment type, dentist |
| **Export** | Export history as PDF report |
| **Linked Records** | Links to appointments, invoices, images |

#### 3.3.2 Data Model: `TreatmentRecord`

```typescript
interface TreatmentRecord {
  _id: ObjectId;
  patientId: ObjectId;
  appointmentId: ObjectId;
  treatmentPlanId?: ObjectId;
  
  treatmentTypeId: ObjectId;
  treatmentName: string;
  
  performedBy: ObjectId;         // Dentist
  assistedBy?: ObjectId[];       // Assistants
  
  toothNumbers: string[];
  surfaces?: string[];
  
  procedure: {
    chiefComplaint: string;
    diagnosis: string;
    procedureNotes: string;
    materialsUsed: string[];
    complications: string;
  };
  
  prescriptions: ObjectId[];     // Reference to Prescription
  
  beforeImages: string[];
  afterImages: string[];
  xrayImages: string[];
  
  fee: number;
  paymentId?: ObjectId;
  
  followUpRequired: boolean;
  followUpDate?: Date;
  followUpNotes?: string;
  
  performedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

---

### 3.4 Pre/Post Treatment Photos

**Purpose**: Capture and compare before/after treatment images for documentation and patient education.

#### 3.4.1 Features

| Feature | Description |
|---------|-------------|
| **Image Upload** | Upload multiple images per treatment |
| **Categorization** | Tag as before, after, during, or X-ray |
| **Comparison View** | Side-by-side before/after slider |
| **Annotations** | Add text annotations on images |
| **Gallery View** | Patient photo gallery organized by date |
| **Privacy Controls** | Consent tracking for image usage |

#### 3.4.2 Data Model: `PatientImage`

```typescript
interface PatientImage {
  _id: ObjectId;
  patientId: ObjectId;
  appointmentId?: ObjectId;
  treatmentRecordId?: ObjectId;
  
  imageUrl: string;
  thumbnailUrl: string;
  
  type: 'before' | 'during' | 'after' | 'xray' | 'document' | 'other';
  category: 'intraoral' | 'extraoral' | 'radiograph' | 'model' | 'other';
  
  toothNumbers: string[];
  
  metadata: {
    filename: string;
    mimeType: string;
    sizeBytes: number;
    dimensions: { width: number; height: number };
  };
  
  annotations: ImageAnnotation[];
  
  uploadedBy: ObjectId;
  uploadedAt: Date;
  
  consent: {
    canUseForEducation: boolean;
    canUseForMarketing: boolean;
    consentDate?: Date;
  };
}

interface ImageAnnotation {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}
```

---

### 3.5 Prescription Management

**Purpose**: Digital prescription generation, tracking, and patient access.

#### 3.5.1 Features

| Feature | Description |
|---------|-------------|
| **Quick Prescribe** | Select from common prescription templates |
| **Drug Database** | Searchable database of medications |
| **Dosage Calculator** | Auto-calculate based on patient weight/age |
| **Drug Interactions** | Alert for known drug interactions |
| **Print/PDF** | Generate printable prescriptions |
| **Digital Access** | Patients can view prescriptions online |
| **Refill Tracking** | Track prescription refill history |

#### 3.5.2 Data Model: `Prescription`

```typescript
interface Prescription {
  _id: ObjectId;
  prescriptionNumber: string;    // e.g., "RX-2024-001234"
  
  patientId: ObjectId;
  prescribedBy: ObjectId;        // Dentist
  appointmentId?: ObjectId;
  
  diagnosis: string;
  
  medications: PrescribedMedication[];
  
  instructions: string;          // General instructions
  dietaryAdvice: string;
  warnings: string;
  
  validUntil: Date;
  
  status: 'active' | 'dispensed' | 'expired' | 'cancelled';
  
  dispensedAt?: Date;
  dispensedBy?: string;          // Pharmacy name
  
  createdAt: Date;
  updatedAt: Date;
}

interface PrescribedMedication {
  medicationName: string;
  genericName: string;
  brandName?: string;
  
  dosage: string;                // e.g., "500mg"
  dosageForm: 'tablet' | 'capsule' | 'syrup' | 'injection' | 'cream' | 'gel' | 'drops' | 'other';
  
  frequency: string;             // e.g., "1-0-1" or "Twice daily"
  timing: 'before_food' | 'after_food' | 'with_food' | 'empty_stomach' | 'any';
  duration: string;              // e.g., "7 days"
  quantity: number;
  
  specialInstructions: string;
}
```

#### 3.5.3 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/prescriptions` | List prescriptions |
| GET | `/api/prescriptions/:id` | Get prescription details |
| POST | `/api/prescriptions` | Create prescription |
| PUT | `/api/prescriptions/:id` | Update prescription |
| GET | `/api/prescriptions/:id/pdf` | Generate PDF |
| GET | `/api/patients/:id/prescriptions` | Patient's prescription history |

#### 3.5.4 UI Pages

| Page | Path | Description |
|------|------|-------------|
| Prescriptions | `/admin/prescriptions` | List all prescriptions |
| Create | `/admin/prescriptions/new` | Create new prescription |
| View | `/admin/prescriptions/:id` | View prescription |
| Patient View | `/user/prescriptions` | Patient's prescriptions |

---

## 4. Patient Experience

### 4.1 SMS/WhatsApp Appointment Reminders

**Purpose**: Reduce no-shows through automated, timely reminders across multiple channels.

#### 4.1.1 Features

| Feature | Description |
|---------|-------------|
| **Multi-Channel** | SMS, WhatsApp, Email, Push notifications |
| **Smart Scheduling** | Send at optimal times (24hr, 2hr before) |
| **Confirmation Request** | Patient can confirm/reschedule via reply |
| **Language Support** | Hindi and English templates |
| **Custom Templates** | Admin-configurable message templates |
| **Delivery Tracking** | Track delivery and read status |

#### 4.1.2 Data Model: `NotificationTemplate`

```typescript
interface NotificationTemplate {
  _id: ObjectId;
  name: string;
  type: 'appointment_reminder' | 'appointment_confirmation' | 'appointment_rescheduled' | 'appointment_cancelled' | 'follow_up' | 'birthday' | 'promotional' | 'custom';
  channel: 'sms' | 'whatsapp' | 'email' | 'push';
  
  subject?: string;              // For email
  body: string;                  // Template with placeholders {{patientName}}, {{date}}, {{time}}
  language: 'en' | 'hi';
  
  triggerBefore?: number;        // Minutes before appointment
  isActive: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

interface NotificationLog {
  _id: ObjectId;
  templateId: ObjectId;
  recipientId: ObjectId;
  appointmentId?: ObjectId;
  
  channel: 'sms' | 'whatsapp' | 'email' | 'push';
  recipient: string;             // Phone/email
  content: string;               // Rendered message
  
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  sentAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  failureReason?: string;
  
  response?: string;             // Patient's reply
  
  createdAt: Date;
}
```

#### 4.1.3 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications/templates` | List templates |
| POST | `/api/notifications/templates` | Create template |
| PUT | `/api/notifications/templates/:id` | Update template |
| POST | `/api/notifications/send` | Send notification |
| GET | `/api/notifications/logs` | View notification history |
| POST | `/api/notifications/webhook` | Handle delivery receipts |

#### 4.1.4 Third-Party Integrations

| Provider | Purpose | Features |
|----------|---------|----------|
| **Twilio** | SMS | Global delivery, delivery reports |
| **WhatsApp Business API** | WhatsApp | Rich media, templates, buttons |
| **SendGrid** | Email | Templates, tracking, analytics |
| **Firebase FCM** | Push | Mobile app notifications |

---

### 4.2 Patient Feedback & Reviews

**Purpose**: Collect post-appointment feedback to improve service quality and build online reputation.

#### 4.2.1 Features

| Feature | Description |
|---------|-------------|
| **Auto-Trigger** | Send feedback request after appointment |
| **Star Rating** | 1-5 star rating for different aspects |
| **Detailed Feedback** | Optional text feedback |
| **NPS Score** | Net Promoter Score calculation |
| **Review Publishing** | Option to publish on website/Google |
| **Response Management** | Admin can respond to feedback |
| **Analytics Dashboard** | Trends, sentiment analysis |

#### 4.2.2 Data Model: `Feedback`

```typescript
interface Feedback {
  _id: ObjectId;
  patientId: ObjectId;
  appointmentId: ObjectId;
  dentistId: ObjectId;
  
  ratings: {
    overall: number;             // 1-5
    cleanliness: number;
    waitTime: number;
    staffBehavior: number;
    treatmentExplanation: number;
    valueForMoney: number;
  };
  
  npsScore: number;              // 0-10 (How likely to recommend?)
  
  feedback: string;              // Open text
  
  wouldRecommend: boolean;
  visitAgain: boolean;
  
  publishConsent: boolean;       // Can show on website
  isPublished: boolean;
  publishedAt?: Date;
  
  adminResponse?: string;
  adminRespondedAt?: Date;
  adminRespondedBy?: ObjectId;
  
  submittedAt: Date;
  createdAt: Date;
}
```

---

### 4.3 Online Payments

**Purpose**: Enable patients to pay online for appointments, deposits, and dues.

#### 4.3.1 Features

| Feature | Description |
|---------|-------------|
| **Payment Gateway** | Razorpay integration for India |
| **Multiple Methods** | UPI, Cards, Net Banking, Wallets |
| **Advance Booking** | Collect deposit during booking |
| **Invoice Payments** | Pay dues from patient portal |
| **Payment Links** | Share payment links via WhatsApp/SMS |
| **Auto-Reconciliation** | Automatic payment matching |
| **Refunds** | Process refunds for cancellations |

#### 4.3.2 Data Model Updates: `Payment`

```typescript
interface PaymentExtended extends Payment {
  // Existing fields...
  
  // New online payment fields
  gateway: 'razorpay' | 'manual' | 'cash' | 'card_swipe';
  
  gatewayOrderId?: string;       // Razorpay order_id
  gatewayPaymentId?: string;     // Razorpay payment_id
  gatewaySignature?: string;     // For verification
  
  paymentLink?: {
    url: string;
    shortUrl: string;
    expiresAt: Date;
    sentVia: ('sms' | 'whatsapp' | 'email')[];
  };
  
  refund?: {
    refundId: string;
    amount: number;
    reason: string;
    status: 'pending' | 'processed' | 'failed';
    processedAt?: Date;
  };
}
```

#### 4.3.3 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment signature |
| POST | `/api/payments/payment-link` | Generate payment link |
| POST | `/api/payments/:id/refund` | Initiate refund |
| POST | `/api/payments/webhook` | Handle Razorpay webhooks |

---

### 4.4 Patient Document Vault

**Purpose**: Secure storage for patient documents, X-rays, reports, and insurance papers.

#### 4.4.1 Features

| Feature | Description |
|---------|-------------|
| **Secure Upload** | Encrypted document storage |
| **Categorization** | X-rays, Lab Reports, Insurance, Consent Forms |
| **Viewer** | In-app document/image viewer |
| **Sharing** | Share documents with other dentists |
| **Version History** | Track document updates |
| **Expiry Alerts** | Alert for expiring insurance |

#### 4.4.2 Data Model: `PatientDocument`

```typescript
interface PatientDocument {
  _id: ObjectId;
  patientId: ObjectId;
  
  category: 'xray' | 'lab_report' | 'insurance' | 'consent' | 'prescription' | 'referral' | 'other';
  subcategory?: string;
  
  title: string;
  description: string;
  
  file: {
    url: string;
    filename: string;
    mimeType: string;
    sizeBytes: number;
  };
  
  metadata: {
    reportDate?: Date;
    laboratoryName?: string;
    referringDoctor?: string;
  };
  
  insuranceDetails?: {
    provider: string;
    policyNumber: string;
    validFrom: Date;
    validUntil: Date;
    coverageAmount: number;
  };
  
  isShared: boolean;
  sharedWith: ObjectId[];        // Other providers
  
  uploadedBy: ObjectId;
  uploadedAt: Date;
  updatedAt: Date;
}
```

---

### 4.5 Family Accounts

**Purpose**: Link family members under one account for convenient booking and payment.

#### 4.5.1 Features

| Feature | Description |
|---------|-------------|
| **Add Family** | Add spouse, children, parents |
| **Quick Switch** | Book appointments for any family member |
| **Unified View** | See all family appointments in one place |
| **Shared Payments** | Primary account handles payments |
| **Age-Based Linking** | Auto-link minor children |
| **Independent Access** | Adult members can have separate logins |

#### 4.5.2 Data Model Updates: `User`

```typescript
interface UserExtended extends User {
  // Existing fields...
  
  familyGroup?: {
    groupId: ObjectId;
    role: 'primary' | 'member';
    relationship?: 'spouse' | 'child' | 'parent' | 'sibling' | 'other';
    canBookForOthers: boolean;
    canViewRecords: boolean;
    canMakePayments: boolean;
  };
}

interface FamilyGroup {
  _id: ObjectId;
  name: string;                  // e.g., "Sharma Family"
  primaryMemberId: ObjectId;
  
  members: {
    userId: ObjectId;
    relationship: string;
    addedAt: Date;
  }[];
  
  sharedBalance: number;         // Clinic credit balance
  
  createdAt: Date;
  updatedAt: Date;
}
```

#### 4.5.3 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/family` | Get family group |
| POST | `/api/family` | Create family group |
| POST | `/api/family/members` | Add family member |
| PUT | `/api/family/members/:id` | Update member permissions |
| DELETE | `/api/family/members/:id` | Remove member |

---

## 5. Scheduling & Calendar

### 5.1 Dentist Availability Calendar

**Purpose**: Manage multiple dentists' schedules, working hours, and availability.

#### 5.1.1 Features

| Feature | Description |
|---------|-------------|
| **Working Hours** | Define regular working hours per dentist |
| **Break Times** | Lunch breaks, tea breaks |
| **Leave Management** | Mark holidays, vacations, sick days |
| **Slot Duration** | Configure appointment slot duration |
| **Overbooking Rules** | Allow controlled overbooking |
| **Calendar View** | Day/Week/Month calendar views |
| **Multi-Dentist View** | Side-by-side comparison |

#### 5.1.2 Data Model: `DentistSchedule`

```typescript
interface DentistSchedule {
  _id: ObjectId;
  dentistId: ObjectId;
  
  regularHours: WeeklySchedule;
  
  breaks: BreakTime[];
  
  slotDuration: number;          // minutes (default: 30)
  bufferTime: number;            // minutes between appointments
  
  maxAppointmentsPerDay: number;
  allowOverbooking: boolean;
  overbookingLimit: number;
  
  createdAt: Date;
  updatedAt: Date;
}

interface WeeklySchedule {
  monday: DaySchedule;
  tuesday: DaySchedule;
  wednesday: DaySchedule;
  thursday: DaySchedule;
  friday: DaySchedule;
  saturday: DaySchedule;
  sunday: DaySchedule;
}

interface DaySchedule {
  isWorkingDay: boolean;
  shifts: { start: string; end: string }[];  // e.g., [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "21:00" }]
}

interface BreakTime {
  name: string;                  // e.g., "Lunch Break"
  startTime: string;
  endTime: string;
  days: number[];                // 0-6 (Sunday-Saturday)
}

interface ScheduleException {
  _id: ObjectId;
  dentistId: ObjectId;
  
  date: Date;
  type: 'leave' | 'holiday' | 'special_hours' | 'blocked';
  reason: string;
  
  // For special_hours
  customHours?: { start: string; end: string }[];
  
  isFullDay: boolean;
  createdAt: Date;
}
```

#### 5.1.3 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/schedules/:dentistId` | Get dentist schedule |
| PUT | `/api/schedules/:dentistId` | Update schedule |
| GET | `/api/schedules/:dentistId/availability` | Get available slots |
| POST | `/api/schedules/exceptions` | Add leave/exception |
| DELETE | `/api/schedules/exceptions/:id` | Remove exception |

---

### 5.2 Recurring Appointments

**Purpose**: Schedule regular check-ups and follow-up appointments automatically.

#### 5.2.1 Features

| Feature | Description |
|---------|-------------|
| **Recurrence Patterns** | Daily, Weekly, Monthly, Custom |
| **Auto-Scheduling** | Automatically create future appointments |
| **Reminder Before** | Remind patient X days before to confirm |
| **Easy Modification** | Modify single or all occurrences |
| **Skip Holidays** | Auto-skip clinic holidays |
| **End Conditions** | End after N occurrences or by date |

#### 5.2.2 Data Model: `RecurringAppointment`

```typescript
interface RecurringAppointment {
  _id: ObjectId;
  patientId: ObjectId;
  dentistId: ObjectId;
  treatmentTypeId: ObjectId;
  
  pattern: {
    type: 'daily' | 'weekly' | 'monthly' | 'custom';
    interval: number;            // Every N days/weeks/months
    daysOfWeek?: number[];       // For weekly: [1, 3, 5] = Mon, Wed, Fri
    dayOfMonth?: number;         // For monthly: 15 = 15th of each month
  };
  
  preferredTime: string;         // "10:00"
  duration: number;              // minutes
  
  startDate: Date;
  endCondition: {
    type: 'never' | 'after_occurrences' | 'by_date';
    occurrences?: number;
    endDate?: Date;
  };
  
  skipHolidays: boolean;
  
  generatedAppointments: ObjectId[];
  
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  
  notes: string;
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

### 5.3 Waitlist Management

**Purpose**: Handle cancellations efficiently by maintaining a waitlist for popular slots.

#### 5.3.1 Features

| Feature | Description |
|---------|-------------|
| **Join Waitlist** | Patients can request specific dates/times |
| **Auto-Notify** | Notify when slot becomes available |
| **Priority Queue** | First-come-first-served or priority based |
| **Time Limit** | Patient has X hours to confirm |
| **Preferences** | Preferred dentist, time range, treatment |
| **Cancel Handling** | Auto-offer slot to waitlisted patients |

#### 5.3.2 Data Model: `WaitlistEntry`

```typescript
interface WaitlistEntry {
  _id: ObjectId;
  patientId: ObjectId;
  
  preferences: {
    preferredDates: Date[];
    preferredTimeRange: { start: string; end: string };
    preferredDentistId?: ObjectId;
    treatmentTypeId?: ObjectId;
    flexibility: 'strict' | 'flexible' | 'any';
  };
  
  priority: number;              // 1 = highest
  
  status: 'waiting' | 'offered' | 'booked' | 'expired' | 'cancelled';
  
  offeredSlot?: {
    appointmentId: ObjectId;
    offeredAt: Date;
    expiresAt: Date;
    respondedAt?: Date;
    accepted: boolean;
  };
  
  notes: string;
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

### 5.4 Chair/Room Management

**Purpose**: Track dental chair and room availability for parallel appointments.

#### 5.4.1 Features

| Feature | Description |
|---------|-------------|
| **Resource Definition** | Define chairs, rooms, equipment |
| **Availability Tracking** | Real-time availability status |
| **Auto-Assignment** | Assign chair during booking |
| **Maintenance Slots** | Block for maintenance/sterilization |
| **Utilization Reports** | Chair usage analytics |

#### 5.4.2 Data Model: `ClinicResource`

```typescript
interface ClinicResource {
  _id: ObjectId;
  type: 'chair' | 'room' | 'equipment';
  name: string;                  // e.g., "Chair 1", "X-Ray Room"
  description: string;
  
  capabilities: string[];        // e.g., ["general", "surgery", "xray"]
  
  isActive: boolean;
  
  maintenanceSchedule?: {
    type: 'daily' | 'weekly';
    duration: number;            // minutes
    time: string;
  };
  
  createdAt: Date;
  updatedAt: Date;
}

interface ResourceBooking {
  _id: ObjectId;
  resourceId: ObjectId;
  appointmentId?: ObjectId;
  
  type: 'appointment' | 'maintenance' | 'blocked';
  
  startTime: Date;
  endTime: Date;
  
  notes: string;
  
  createdAt: Date;
}
```

---

## 6. Financial & Inventory

### 6.1 Insurance Claims Management

**Purpose**: Track and manage dental insurance claims for patients.

#### 6.1.1 Features

| Feature | Description |
|---------|-------------|
| **Insurance Profiles** | Store patient insurance details |
| **Pre-Authorization** | Submit pre-auth requests |
| **Claim Submission** | Create and submit claims |
| **Status Tracking** | Track claim status |
| **EOB Processing** | Record Explanation of Benefits |
| **Denial Management** | Handle and appeal denied claims |
| **Reporting** | Insurance revenue analytics |

#### 6.1.2 Data Model: `InsuranceClaim`

```typescript
interface InsuranceClaim {
  _id: ObjectId;
  claimNumber: string;           // e.g., "CLM-2024-001234"
  
  patientId: ObjectId;
  appointmentId: ObjectId;
  treatmentRecordId: ObjectId;
  
  insurance: {
    providerId: ObjectId;
    providerName: string;
    policyNumber: string;
    groupNumber?: string;
    subscriberName: string;
    subscriberDOB: Date;
    relationship: 'self' | 'spouse' | 'child' | 'other';
  };
  
  diagnosis: {
    code: string;                // ICD-10 code
    description: string;
  }[];
  
  procedures: {
    code: string;                // CDT code
    description: string;
    toothNumber?: string;
    surface?: string;
    fee: number;
    quantity: number;
  }[];
  
  amounts: {
    totalBilled: number;
    allowedAmount: number;
    deductible: number;
    copay: number;
    insurancePaid: number;
    patientResponsibility: number;
    adjustments: number;
  };
  
  status: 'draft' | 'submitted' | 'pending' | 'approved' | 'partially_approved' | 'denied' | 'paid' | 'appealed';
  
  submittedAt?: Date;
  processedAt?: Date;
  
  denialReason?: string;
  appealNotes?: string;
  
  attachments: string[];         // Claim forms, X-rays
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

### 6.2 EMI/Payment Plans

**Purpose**: Allow patients to pay for expensive treatments in installments.

#### 6.2.1 Features

| Feature | Description |
|---------|-------------|
| **Plan Creation** | Create custom payment plans |
| **Flexible Terms** | 3, 6, 12 month options |
| **Interest Options** | No-interest or interest-bearing |
| **Auto-Reminders** | Payment due reminders |
| **Down Payment** | Configurable initial payment |
| **Early Payoff** | Allow early full payment |
| **Default Handling** | Track and handle defaults |

#### 6.2.2 Data Model: `PaymentPlan`

```typescript
interface PaymentPlan {
  _id: ObjectId;
  planNumber: string;            // e.g., "EMI-2024-001234"
  
  patientId: ObjectId;
  treatmentPlanId?: ObjectId;
  
  totalAmount: number;
  downPayment: number;
  financedAmount: number;
  
  terms: {
    months: number;
    interestRate: number;        // 0 for no interest
    monthlyPayment: number;
  };
  
  installments: Installment[];
  
  status: 'active' | 'completed' | 'defaulted' | 'cancelled';
  
  startDate: Date;
  endDate: Date;
  
  createdBy: ObjectId;
  approvedBy: ObjectId;
  
  createdAt: Date;
  updatedAt: Date;
}

interface Installment {
  _id: ObjectId;
  installmentNumber: number;
  
  dueDate: Date;
  amount: number;
  
  status: 'pending' | 'paid' | 'overdue' | 'waived';
  
  paymentId?: ObjectId;
  paidAt?: Date;
  paidAmount?: number;
  
  remindersSent: Date[];
}
```

---

### 6.3 Inventory Management

**Purpose**: Track dental supplies, materials, and equipment with reorder alerts.

#### 6.3.1 Features

| Feature | Description |
|---------|-------------|
| **Item Catalog** | Comprehensive supply database |
| **Stock Tracking** | Real-time inventory levels |
| **Reorder Alerts** | Auto-alert when stock is low |
| **Purchase Orders** | Create and track POs |
| **Vendor Management** | Manage suppliers |
| **Usage Tracking** | Link usage to treatments |
| **Expiry Tracking** | Alert for expiring items |
| **Cost Analytics** | Inventory cost reports |

#### 6.3.2 Data Model: `InventoryItem`

```typescript
interface InventoryItem {
  _id: ObjectId;
  sku: string;
  name: string;
  description: string;
  category: 'consumable' | 'instrument' | 'equipment' | 'medicine' | 'other';
  subcategory: string;
  
  unit: string;                  // "pieces", "boxes", "ml"
  unitPrice: number;
  
  stock: {
    current: number;
    reserved: number;
    available: number;
    reorderLevel: number;
    reorderQuantity: number;
  };
  
  vendor: {
    vendorId: ObjectId;
    vendorName: string;
    vendorSku?: string;
  };
  
  batches: InventoryBatch[];
  
  isActive: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

interface InventoryBatch {
  batchNumber: string;
  quantity: number;
  remainingQuantity: number;
  purchasePrice: number;
  expiryDate?: Date;
  receivedDate: Date;
  purchaseOrderId?: ObjectId;
}

interface InventoryTransaction {
  _id: ObjectId;
  itemId: ObjectId;
  batchNumber?: string;
  
  type: 'purchase' | 'usage' | 'adjustment' | 'return' | 'expired' | 'transfer';
  quantity: number;              // positive for in, negative for out
  
  relatedTo?: {
    type: 'appointment' | 'purchase_order' | 'manual';
    referenceId?: ObjectId;
  };
  
  notes: string;
  performedBy: ObjectId;
  
  createdAt: Date;
}
```

---

### 6.4 Expense Tracking

**Purpose**: Record and categorize clinic operational expenses.

#### 6.4.1 Features

| Feature | Description |
|---------|-------------|
| **Expense Categories** | Rent, utilities, salaries, supplies |
| **Receipt Upload** | Attach receipts and invoices |
| **Recurring Expenses** | Auto-record monthly expenses |
| **Budget Tracking** | Compare actual vs budget |
| **Approval Workflow** | Expense approval for staff |
| **Reports** | Monthly/yearly expense reports |

#### 6.4.2 Data Model: `Expense`

```typescript
interface Expense {
  _id: ObjectId;
  expenseNumber: string;
  
  category: ExpenseCategory;
  subcategory: string;
  
  description: string;
  amount: number;
  currency: string;
  
  vendorName?: string;
  invoiceNumber?: string;
  
  date: Date;
  dueDate?: Date;
  paidDate?: Date;
  
  paymentMethod?: string;
  
  isRecurring: boolean;
  recurringPattern?: {
    frequency: 'monthly' | 'quarterly' | 'yearly';
    nextDueDate: Date;
  };
  
  receipts: string[];            // File URLs
  
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  
  submittedBy: ObjectId;
  approvedBy?: ObjectId;
  
  createdAt: Date;
  updatedAt: Date;
}

type ExpenseCategory = 
  | 'rent' | 'utilities' | 'salaries' | 'supplies'
  | 'equipment' | 'maintenance' | 'marketing'
  | 'insurance' | 'taxes' | 'professional_fees'
  | 'training' | 'travel' | 'miscellaneous';
```

---

### 6.5 Detailed Invoices

**Purpose**: Generate professional, itemized invoices with tax breakdown.

#### 6.5.1 Features

| Feature | Description |
|---------|-------------|
| **Auto-Generation** | Create from appointments |
| **Itemized** | Treatment-wise breakdown |
| **Tax Calculation** | GST/HSN code support |
| **Discounts** | Apply percentage or fixed discounts |
| **Logo & Branding** | Customizable clinic branding |
| **PDF Export** | Professional PDF generation |
| **Email/WhatsApp** | Send invoices digitally |
| **Duplicate Handling** | Mark as duplicate/revised |

#### 6.5.2 Data Model: `Invoice`

```typescript
interface Invoice {
  _id: ObjectId;
  invoiceNumber: string;         // e.g., "INV-2024-001234"
  
  patientId: ObjectId;
  appointmentIds: ObjectId[];
  
  billingAddress: {
    name: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    gstin?: string;
  };
  
  items: InvoiceItem[];
  
  subtotal: number;
  
  discounts: {
    type: 'percentage' | 'fixed';
    value: number;
    amount: number;
    reason?: string;
  }[];
  
  taxDetails: {
    taxableAmount: number;
    cgst: { rate: number; amount: number };
    sgst: { rate: number; amount: number };
    igst: { rate: number; amount: number };
    totalTax: number;
  };
  
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  
  payments: ObjectId[];
  
  status: 'draft' | 'sent' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled';
  
  dueDate: Date;
  
  notes: string;
  termsAndConditions: string;
  
  sentVia: ('email' | 'whatsapp' | 'print')[];
  
  createdAt: Date;
  updatedAt: Date;
}

interface InvoiceItem {
  treatmentTypeId?: ObjectId;
  description: string;
  hsnCode?: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
  total: number;
}
```

---

## 7. Staff & Operations

### 7.1 Doctor Profiles

**Purpose**: Showcase dentist qualifications, specializations, and patient reviews.

#### 7.1.1 Features

| Feature | Description |
|---------|-------------|
| **Profile Page** | Public-facing doctor profile |
| **Qualifications** | Degrees, certifications, memberships |
| **Specializations** | Areas of expertise |
| **Experience** | Years of experience, positions |
| **Reviews Display** | Show patient reviews |
| **Photo Gallery** | Professional photos |
| **Languages** | Languages spoken |
| **Booking Link** | Direct booking with specific doctor |

#### 7.1.2 Data Model: `DoctorProfile`

```typescript
interface DoctorProfile {
  _id: ObjectId;
  userId: ObjectId;              // Reference to User
  
  displayName: string;
  designation: string;           // e.g., "Senior Dental Surgeon"
  bio: string;
  
  qualifications: {
    degree: string;              // e.g., "BDS", "MDS"
    institution: string;
    year: number;
  }[];
  
  specializations: string[];     // e.g., ["Orthodontics", "Implants"]
  
  experience: {
    totalYears: number;
    positions: {
      title: string;
      organization: string;
      from: Date;
      to?: Date;
      current: boolean;
    }[];
  };
  
  memberships: {
    organization: string;
    membershipId?: string;
  }[];
  
  awards: {
    title: string;
    year: number;
    issuer: string;
  }[];
  
  languages: string[];
  
  photos: {
    profile: string;
    gallery: string[];
  };
  
  socialLinks: {
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
  
  isPubliclyVisible: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

### 7.2 Staff Shift Management

**Purpose**: Schedule and track staff working shifts and attendance.

#### 7.2.1 Features

| Feature | Description |
|---------|-------------|
| **Shift Definition** | Define shift timings |
| **Staff Assignment** | Assign staff to shifts |
| **Roster View** | Weekly/monthly roster |
| **Shift Swap** | Request and approve swaps |
| **Attendance Tracking** | Clock in/out tracking |
| **Leave Requests** | Submit and approve leaves |
| **Overtime Tracking** | Track overtime hours |
| **Notifications** | Shift reminders |

#### 7.2.2 Data Model: `StaffShift`

```typescript
interface ShiftDefinition {
  _id: ObjectId;
  name: string;                  // e.g., "Morning Shift"
  startTime: string;             // "09:00"
  endTime: string;               // "14:00"
  breakDuration: number;         // minutes
  color: string;                 // for calendar display
  isActive: boolean;
}

interface StaffRoster {
  _id: ObjectId;
  staffId: ObjectId;
  date: Date;
  shiftId: ObjectId;
  
  status: 'scheduled' | 'completed' | 'absent' | 'leave' | 'swapped';
  
  actualTimes?: {
    clockIn: Date;
    clockOut: Date;
    breakStart?: Date;
    breakEnd?: Date;
  };
  
  overtime?: {
    hours: number;
    approved: boolean;
    approvedBy?: ObjectId;
  };
  
  swapRequest?: {
    requestedWith: ObjectId;
    status: 'pending' | 'approved' | 'rejected';
    approvedBy?: ObjectId;
  };
  
  notes: string;
  
  createdAt: Date;
  updatedAt: Date;
}

interface LeaveRequest {
  _id: ObjectId;
  staffId: ObjectId;
  
  type: 'casual' | 'sick' | 'earned' | 'unpaid' | 'compensatory';
  
  fromDate: Date;
  toDate: Date;
  totalDays: number;
  
  reason: string;
  
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  
  approvedBy?: ObjectId;
  approvedAt?: Date;
  rejectionReason?: string;
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

### 7.3 Doctor Commission Tracking

**Purpose**: Calculate and track commissions for visiting specialists.

#### 7.3.1 Features

| Feature | Description |
|---------|-------------|
| **Commission Rules** | Percentage or fixed per treatment |
| **Auto-Calculation** | Calculate from completed treatments |
| **Period Summaries** | Monthly commission reports |
| **Payout Tracking** | Track commission payments |
| **Multiple Structures** | Different rates per treatment type |
| **Tiered Rates** | Volume-based commission tiers |

#### 7.3.2 Data Model: `CommissionStructure`

```typescript
interface CommissionStructure {
  _id: ObjectId;
  doctorId: ObjectId;
  
  name: string;
  
  defaultRate: {
    type: 'percentage' | 'fixed';
    value: number;
  };
  
  treatmentRates: {
    treatmentTypeId: ObjectId;
    type: 'percentage' | 'fixed';
    value: number;
  }[];
  
  tiers?: {
    minAmount: number;
    maxAmount: number;
    rate: number;
  }[];
  
  effectiveFrom: Date;
  effectiveTo?: Date;
  
  isActive: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

interface CommissionRecord {
  _id: ObjectId;
  doctorId: ObjectId;
  period: {
    month: number;
    year: number;
  };
  
  entries: {
    appointmentId: ObjectId;
    treatmentName: string;
    treatmentAmount: number;
    commissionType: 'percentage' | 'fixed';
    commissionRate: number;
    commissionAmount: number;
    date: Date;
  }[];
  
  totalTreatmentAmount: number;
  totalCommission: number;
  
  status: 'calculated' | 'verified' | 'paid';
  
  paidAmount: number;
  paidAt?: Date;
  paymentReference?: string;
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

### 7.4 Lab Work Tracking

**Purpose**: Track outsourced dental lab work like crowns, dentures, and implants.

#### 7.4.1 Features

| Feature | Description |
|---------|-------------|
| **Lab Partner Management** | Manage external labs |
| **Work Orders** | Create and send lab orders |
| **Status Tracking** | Track order status |
| **Due Dates** | Expected delivery tracking |
| **Quality Control** | Record quality issues |
| **Cost Tracking** | Lab costs per patient |
| **Alerts** | Overdue work alerts |
| **Reports** | Lab utilization reports |

#### 7.4.2 Data Model: `LabWorkOrder`

```typescript
interface LabPartner {
  _id: ObjectId;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  
  specializations: string[];     // e.g., ["Crowns", "Bridges", "Dentures"]
  
  averageTurnaround: number;     // days
  
  pricing: {
    itemType: string;
    price: number;
  }[];
  
  rating: number;
  
  isActive: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

interface LabWorkOrder {
  _id: ObjectId;
  orderNumber: string;           // e.g., "LAB-2024-001234"
  
  patientId: ObjectId;
  appointmentId: ObjectId;
  dentistId: ObjectId;
  
  labPartnerId: ObjectId;
  
  items: {
    type: string;                // e.g., "Crown", "Bridge", "Denture"
    material: string;            // e.g., "Zirconia", "PFM"
    shade: string;
    toothNumbers: string[];
    specifications: string;
    quantity: number;
    unitCost: number;
    totalCost: number;
  }[];
  
  totalCost: number;
  
  impressionTaken: boolean;
  impressionDate?: Date;
  
  status: 'pending' | 'sent' | 'in_progress' | 'ready' | 'delivered' | 'fitted' | 'returned' | 'cancelled';
  
  sentToLabAt?: Date;
  expectedDelivery: Date;
  actualDelivery?: Date;
  
  deliveryNotes: string;
  
  qualityIssues?: {
    issue: string;
    reportedAt: Date;
    resolution: string;
    resolvedAt?: Date;
  }[];
  
  attachments: string[];         // Photos, prescriptions
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 8. Communication & Marketing

### 8.1 Email Campaigns

**Purpose**: Automated email marketing for patient engagement and retention.

#### 8.1.1 Features

| Feature | Description |
|---------|-------------|
| **Template Library** | Pre-designed email templates |
| **Birthday Wishes** | Auto-send on patient birthdays |
| **Festival Greetings** | Diwali, Christmas, New Year |
| **Promotional Offers** | Announce discounts and packages |
| **Re-engagement** | Inactive patient outreach |
| **Analytics** | Open rates, click rates |

#### 8.1.2 Data Model: `EmailCampaign`

```typescript
interface EmailCampaign {
  _id: ObjectId;
  name: string;
  type: 'birthday' | 'festival' | 'promotional' | 'newsletter' | 'custom';
  subject: string;
  content: string;
  targetAudience: {
    type: 'all' | 'segment' | 'manual';
    filters?: object;
    manualRecipients?: ObjectId[];
  };
  schedule: {
    type: 'immediate' | 'scheduled' | 'recurring';
    scheduledAt?: Date;
  };
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'cancelled';
  stats: {
    totalRecipients: number;
    sent: number;
    opened: number;
    clicked: number;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

---

### 8.2 Referral Program

**Purpose**: Incentivize patient referrals through rewards.

#### 8.2.1 Features

| Feature | Description |
|---------|-------------|
| **Referral Codes** | Unique codes per patient |
| **Reward Points** | Points for successful referrals |
| **Tracking** | Track referral chains |
| **Sharing** | Easy sharing via WhatsApp |
| **Dual Rewards** | Reward both referrer and referee |

#### 8.2.2 Data Model: `ReferralProgram`

```typescript
interface ReferralCode {
  _id: ObjectId;
  patientId: ObjectId;
  code: string;
  stats: { timesUsed: number; totalRewardsEarned: number };
  isActive: boolean;
  createdAt: Date;
}

interface Referral {
  _id: ObjectId;
  referrerPatientId: ObjectId;
  referredPatientId: ObjectId;
  referralCode: string;
  status: 'pending' | 'completed' | 'expired';
  rewards: {
    referrerReward: { type: string; value: number; credited: boolean };
    referredReward: { type: string; value: number; applied: boolean };
  };
  createdAt: Date;
}
```

---

### 8.3 Bulk Messaging

**Purpose**: Send announcements to patient groups via SMS/WhatsApp/Email.

#### 8.3.1 Features

| Feature | Description |
|---------|-------------|
| **Multi-Channel** | SMS, WhatsApp, Email combined |
| **Segmentation** | Target specific patient groups |
| **Scheduling** | Schedule for optimal timing |
| **Personalization** | Dynamic placeholders |
| **Delivery Reports** | Track message delivery |

---

### 8.4 Internal Staff Chat

**Purpose**: Quick staff-to-staff messaging for clinic coordination.

#### 8.4.1 Features

| Feature | Description |
|---------|-------------|
| **Direct Messages** | One-on-one chat |
| **Group Chats** | Team/department groups |
| **File Sharing** | Share documents, images |
| **Notifications** | Real-time push notifications |

---

## 9. Technical Architecture

### 9.1 New Data Models Summary

| Model | Purpose |
|-------|---------|
| TreatmentPlan | Multi-phase treatment planning |
| DentalChart | Tooth-by-tooth condition tracking |
| TreatmentRecord | Treatment history records |
| PatientImage | Before/after photos and X-rays |
| Prescription | Digital prescriptions |
| NotificationTemplate | SMS/Email/WhatsApp templates |
| Feedback | Patient reviews and ratings |
| PatientDocument | Document vault |
| FamilyGroup | Family account linking |
| DentistSchedule | Availability management |
| RecurringAppointment | Recurring booking patterns |
| WaitlistEntry | Waitlist management |
| ClinicResource | Chair/room management |
| InsuranceClaim | Insurance claims |
| PaymentPlan | EMI/installments |
| InventoryItem | Supply tracking |
| Expense | Expense management |
| Invoice | Detailed invoicing |
| DoctorProfile | Professional profiles |
| StaffRoster | Shift management |
| CommissionStructure | Doctor commissions |
| LabWorkOrder | Lab work tracking |
| EmailCampaign | Marketing campaigns |
| ReferralCode | Referral program |
| ChatMessage | Internal messaging |

### 9.2 Third-Party Integrations

| Service | Purpose | Priority |
|---------|---------|----------|
| Razorpay | Online payments | High |
| Twilio | SMS notifications | High |
| WhatsApp Business API | WhatsApp messaging | High |
| SendGrid | Email delivery | Medium |
| AWS S3 / Cloudinary | File storage | High |

---

## 10. Implementation Roadmap

### Phase 1: Foundation (Months 1-2)
- Treatment Plans, Prescription Management
- SMS/WhatsApp Reminders (Twilio)
- Patient Feedback system

### Phase 2: Scheduling (Months 3-4)
- Dentist Availability Calendar
- Recurring Appointments
- Waitlist & Chair Management

### Phase 3: Financial (Months 5-6)
- Online Payments (Razorpay)
- Detailed Invoices with GST
- EMI/Payment Plans, Expense Tracking

### Phase 4: Clinical Advanced (Months 7-8)
- Dental Charts (Odontogram)
- Treatment History Timeline
- Patient Image Gallery & Document Vault

### Phase 5: Operations (Months 9-10)
- Doctor Profiles, Staff Shift Management
- Lab Work Tracking, Doctor Commission Tracking

### Phase 6: Growth (Months 11-12)
- Email Campaigns, Referral Program
- Family Accounts, Internal Chat

---

## 11. Success Criteria

| Metric | Target |
|--------|--------|
| Appointment No-Show Rate | Reduce by 40% |
| Patient Retention Rate | Increase by 25% |
| Revenue Per Chair/Day | Increase by 20% |
| Staff Productivity | Increase by 30% |
| Patient Satisfaction Score | Above 4.5/5 |

---

**Document Version**: 1.0  
**Last Updated**: December 23, 2024  
**Author**: SmileSure Development Team

---

