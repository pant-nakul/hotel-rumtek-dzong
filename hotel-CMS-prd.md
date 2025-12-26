# Hotel Management System - Product Requirements Document

**Version**: 1.0  
**Date**: December 26, 2024  
**Project**: SmileSure → HotelHub Transformation

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Transformation Overview](#2-transformation-overview)
3. [Data Model Mapping](#3-data-model-mapping)
4. [Landing Pages (Public Website)](#4-landing-pages-public-website)
5. [Hotel CMS/CRM Features](#5-hotel-cmscrm-features)
6. [Role-Based Access](#6-role-based-access)
7. [API Routes Transformation](#7-api-routes-transformation)
8. [File Changes Summary](#8-file-changes-summary)
9. [Implementation Phases](#9-implementation-phases)
10. [Verification Plan](#10-verification-plan)

---

## 1. Executive Summary

### 1.1 Objective

Transform the existing SmileSure Dental Clinic Management System into a comprehensive Hotel Management System (HMS) with a public-facing website and a full-fledged CRM/CMS for hotel operations.

### 1.2 Key Requirements

| Requirement | Details |
|-------------|---------|
| **No Dental References** | Complete removal of all dentist/clinic terminology |
| **Hotel CMS/CRM** | Full hospitality management system |
| **No File Uploads** | All images/videos via public URLs only |
| **Real-time Updates** | Dynamic content from `/super-admin/hotel` |
| **Budget Conscious** | No third-party file hosting services |

### 1.3 Success Metrics

| Metric | Target |
|--------|--------|
| Zero dental references | 100% |
| All CMS fields editable | Live updates |
| Booking conversion | Track inquiries |
| Mobile responsive | All pages |

---

## 2. Transformation Overview

### 2.1 Terminology Mapping

| Dental Terms | Hotel Terms |
|--------------|-------------|
| Clinic | Hotel / Property |
| Patient | Guest |
| Appointment | Reservation / Booking |
| Treatment Type | Room Type |
| Treatment Plan | Stay Package |
| Prescription | Service Order |
| Dental Chart | Room Layout / Floor Plan |
| Treatment Record | Booking History |
| Front Desk Staff | Receptionist |
| Doctor/Dentist | Hotel Manager / Staff |
| Check-up | Check-in / Check-out |

### 2.2 Core Modules Transformation

| Current Module | Transformed Module |
|----------------|-------------------|
| Appointment Management | Reservation Management |
| Patient Management | Guest Management |
| Treatment Types | Room Types & Services |
| Treatment Plans | Stay Packages |
| Prescriptions | Room Service Orders |
| Payments | Billing & Payments |
| Dental Charts | Room Inventory / Floor Plan |
| Clinic Management | Hotel Property Management |
| Treatment History | Stay History |
| Feedback | Guest Reviews |

---

## 3. Data Model Mapping

### 3.1 Hotel Model (Replaces Clinic)

```typescript
interface Hotel {
  _id: ObjectId;
  name: string;
  tagline: string;
  fullName: string;
  description: string;
  starRating: number;              // 1-5 stars
  phone: string;
  email: string;
  whatsapp: string;
  
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
  };
  fullAddress: string;
  mapUrl: string;
  mapEmbed: string;
  
  checkInTime: string;             // e.g., "14:00"
  checkOutTime: string;            // e.g., "11:00"
  
  policies: {
    cancellation: string;
    pets: string;
    smoking: string;
    children: string;
  };
  
  amenities: HotelAmenity[];       // Pool, Gym, Restaurant, etc.
  
  images: {
    hero: string;                  // URL
    gallery: string[];             // URLs
    logo: string;
  };
  
  social: {
    facebook: string;
    instagram: string;
    twitter: string;
    tripadvisor: string;
  };
  
  // CMS visibility toggles
  visible: {
    [key: string]: boolean;
  };
}

interface HotelAmenity {
  name: string;
  icon: string;
  description: string;
  visible: boolean;
}
```

### 3.2 RoomType Model (Replaces TreatmentType)

```typescript
interface RoomType {
  _id: ObjectId;
  name: string;                    // "Deluxe Room", "Suite", etc.
  slug: string;
  description: string;
  shortDescription: string;
  
  capacity: {
    adults: number;
    children: number;
    maxOccupancy: number;
  };
  
  size: {
    value: number;
    unit: 'sqft' | 'sqm';
  };
  
  bedType: 'single' | 'double' | 'twin' | 'king' | 'queen';
  numberOfBeds: number;
  
  pricing: {
    basePrice: number;
    currency: string;
    taxPercent: number;
    extraPersonCharge: number;
  };
  
  amenities: string[];             // AC, WiFi, TV, Mini Bar, etc.
  
  images: string[];                // Public URLs
  
  totalRooms: number;              // Inventory count
  
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### 3.3 Reservation Model (Replaces Appointment)

```typescript
interface Reservation {
  _id: ObjectId;
  reservationNumber: string;       // e.g., "RES-2024-001234"
  
  guestId: ObjectId;               // Reference to User (Guest)
  roomTypeId: ObjectId;
  assignedRoomNumber?: string;     // Physical room number
  
  checkInDate: Date;
  checkOutDate: Date;
  numberOfNights: number;
  
  guests: {
    adults: number;
    children: number;
    names: string[];
  };
  
  status: 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled' | 'no-show';
  
  specialRequests: string;
  
  pricing: {
    roomCharges: number;
    taxes: number;
    serviceCharges: number;
    discounts: number;
    totalAmount: number;
  };
  
  payment: {
    status: 'pending' | 'partial' | 'paid' | 'refunded';
    advanceAmount: number;
    balanceAmount: number;
  };
  
  source: 'website' | 'walkin' | 'phone' | 'ota' | 'corporate';
  
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
```

### 3.4 Guest Model (Extends User)

```typescript
interface Guest extends User {
  role: 'GUEST';                   // Was 'PATIENT'
  
  profile: {
    nationality: string;
    idType: 'passport' | 'aadhar' | 'driving_license' | 'voter_id';
    idNumber: string;
    dateOfBirth: Date;
  };
  
  preferences: {
    roomType: string;
    floorPreference: 'low' | 'high' | 'any';
    dietaryRestrictions: string[];
    specialNeeds: string;
  };
  
  loyaltyPoints: number;
  membershipTier: 'standard' | 'silver' | 'gold' | 'platinum';
  
  stayHistory: ObjectId[];         // Reservation references
  totalStays: number;
  totalSpent: number;
}
```

### 3.5 RoomServiceOrder Model (Replaces Prescription)

```typescript
interface RoomServiceOrder {
  _id: ObjectId;
  orderNumber: string;             // e.g., "ORD-2024-001234"
  
  reservationId: ObjectId;
  guestId: ObjectId;
  roomNumber: string;
  
  items: OrderItem[];
  
  category: 'food' | 'laundry' | 'housekeeping' | 'minibar' | 'spa' | 'other';
  
  status: 'pending' | 'preparing' | 'delivered' | 'cancelled';
  
  specialInstructions: string;
  
  pricing: {
    subtotal: number;
    taxes: number;
    serviceCharge: number;
    totalAmount: number;
  };
  
  billedToRoom: boolean;
  paymentId?: ObjectId;
  
  orderedAt: Date;
  deliveredAt?: Date;
  
  createdBy: ObjectId;
  createdAt: Date;
}

interface OrderItem {
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}
```

### 3.6 StayPackage Model (Replaces TreatmentPlan)

```typescript
interface StayPackage {
  _id: ObjectId;
  name: string;                    // "Romantic Getaway", "Business Stay", etc.
  description: string;
  
  inclusions: PackageInclusion[];
  
  validFrom: Date;
  validUntil: Date;
  
  pricing: {
    basePrice: number;
    perNightPrice: number;
    minNights: number;
    maxNights: number;
  };
  
  applicableRoomTypes: ObjectId[];
  
  termsAndConditions: string;
  
  isActive: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

interface PackageInclusion {
  name: string;                    // "Breakfast", "Airport Transfer", etc.
  description: string;
  value: number;
}
```

### 3.7 RoomInventory Model (Replaces DentalChart)

```typescript
interface RoomInventory {
  _id: ObjectId;
  roomNumber: string;
  floor: number;
  
  roomTypeId: ObjectId;
  
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning' | 'blocked';
  
  currentReservationId?: ObjectId;
  
  features: string[];              // Specific room features
  
  lastCleaned: Date;
  lastMaintenance: Date;
  
  notes: string;
  
  createdAt: Date;
  updatedAt: Date;
}
```

### 3.8 BookingHistory Model (Replaces TreatmentRecord)

```typescript
interface BookingHistory {
  _id: ObjectId;
  guestId: ObjectId;
  reservationId: ObjectId;
  
  roomTypeBooked: string;
  roomNumber: string;
  
  checkInDate: Date;
  checkOutDate: Date;
  numberOfNights: number;
  
  totalAmount: number;
  paymentStatus: 'paid' | 'partial' | 'unpaid';
  
  serviceOrders: ObjectId[];
  
  guestFeedbackId?: ObjectId;
  
  createdAt: Date;
}
```

---

## 4. Landing Pages (Public Website)

### 4.1 Page Transformations

| Current Page | New Page | Content |
|--------------|----------|---------|
| `/` (Home) | `/` (Home) | Hotel hero, rooms showcase, amenities, booking CTA |
| `/about` | `/about` | About the hotel, history, team |
| `/services` | `/rooms` | Room types listing |
| `/services/[slug]` | `/rooms/[slug]` | Individual room details |
| `/clinic` | `/facilities` | Hotel amenities, facilities, gallery |
| `/appointment` | `/booking` | Room booking form |
| `/testimonials` | `/reviews` | Guest reviews |
| `/faq` | `/faq` | Hotel FAQ |
| `/contact` | `/contact` | Contact, map, directions |

### 4.2 New Site Data Structure

```json
{
  "hotel": {
    "name": "The Grand Stay",
    "tagline": "Luxury & Comfort",
    "fullName": "The Grand Stay Hotel",
    "description": "Experience luxury hospitality with modern amenities in the heart of the city",
    "starRating": 4,
    "phone": "+91 XXXXXXXXXX",
    "email": "info@thegrandstay.com",
    "whatsapp": "91XXXXXXXXXX",
    "address": {
      "line1": "Plot No. XX",
      "line2": "Main Street",
      "city": "City Name",
      "state": "State",
      "pincode": "XXXXXX"
    },
    "checkInTime": "14:00",
    "checkOutTime": "11:00"
  },
  "navigation": [
    { "label": "Home", "href": "/" },
    { "label": "About", "href": "/about" },
    { "label": "Rooms", "href": "/rooms" },
    { "label": "Facilities", "href": "/facilities" },
    { "label": "Reviews", "href": "/reviews" },
    { "label": "FAQ", "href": "/faq" },
    { "label": "Contact", "href": "/contact" }
  ],
  "hero": {
    "headline": "Your Perfect Stay Awaits",
    "subheadline": "Discover comfort, elegance, and exceptional hospitality at The Grand Stay Hotel.",
    "ctaPrimary": "Book Now",
    "ctaSecondary": "View Rooms"
  },
  "roomTypes": [...],
  "amenities": [...],
  "whyChooseUs": [
    {
      "title": "Prime Location",
      "description": "Located in the heart of the city with easy access to major attractions.",
      "icon": "MapPin"
    },
    {
      "title": "Comfortable Rooms",
      "description": "Spacious, well-appointed rooms designed for your comfort.",
      "icon": "Bed"
    },
    {
      "title": "24/7 Service",
      "description": "Round-the-clock front desk and room service for all your needs.",
      "icon": "Clock"
    },
    {
      "title": "Modern Amenities",
      "description": "Free WiFi, AC, TV, and premium toiletries in every room.",
      "icon": "Wifi"
    }
  ]
}
```

---

## 5. Hotel CMS/CRM Features

### 5.1 Admin Dashboard

| Module | Features |
|--------|----------|
| **Dashboard** | Today's arrivals, departures, occupancy stats, revenue |
| **Reservations** | List, create, edit, cancel, check-in/out |
| **Guests** | Guest profiles, preferences, history |
| **Room Types** | Manage room categories and pricing |
| **Room Inventory** | Room status, housekeeping, maintenance |
| **Room Service** | Food orders, laundry, housekeeping requests |
| **Packages** | Stay packages, seasonal offers |
| **Payments** | Billing, invoices, payment tracking |
| **Analytics** | Occupancy reports, revenue reports |
| **Settings** | GST, taxes, hotel policies |

### 5.2 Front Desk Dashboard

| Module | Features |
|--------|----------|
| **Dashboard** | Today's check-ins/outs, quick actions |
| **Reservations** | View, check-in, check-out, room assign |
| **Walk-in Booking** | Create instant reservations |
| **Guests** | View guest details, preferences |
| **Room Status** | Quick view of room availability |
| **Profile** | Staff profile |

### 5.3 Guest Portal

| Module | Features |
|--------|----------|
| **Dashboard** | Current/upcoming bookings |
| **My Reservations** | View, modify, cancel bookings |
| **Book a Room** | New reservation |
| **My Profile** | Personal info, preferences |
| **Stay History** | Past stays, invoices |
| **Room Service** | Order food, request services |

### 5.4 Super Admin Features

| Module | Features |
|--------|----------|
| **Dashboard** | System-wide analytics |
| **Hotel Management** | Edit all hotel/site data (CMS) |
| **Admin Management** | Create/manage admin accounts |
| **Notifications** | Manage notification templates |

---

## 6. Role-Based Access

### 6.1 Role Mapping

| Current Role | New Role | Permissions |
|--------------|----------|-------------|
| PATIENT | GUEST | Book rooms, view history, room service |
| ADMIN | ADMIN | Full hotel management |
| FRONT_DESK | RECEPTIONIST | Reservations, check-in/out, guests |
| SUPER_ADMIN | SUPER_ADMIN | All + CMS management |

### 6.2 Route Protection

| Route Pattern | Allowed Roles |
|--------------|---------------|
| `/admin/*` | ADMIN, SUPER_ADMIN |
| `/receptionist/*` | RECEPTIONIST, ADMIN, SUPER_ADMIN |
| `/guest/*` | GUEST (authenticated) |
| `/super-admin/*` | SUPER_ADMIN only |

---

## 7. API Routes Transformation

### 7.1 Route Renaming

| Current Route | New Route |
|---------------|-----------|
| `/api/clinic` | `/api/hotel` |
| `/api/appointments` | `/api/reservations` |
| `/api/patients` | `/api/guests` |
| `/api/treatment-types` | `/api/room-types` |
| `/api/treatment-plans` | `/api/stay-packages` |
| `/api/prescriptions` | `/api/room-service` |
| `/api/dental-chart` | `/api/room-inventory` |
| `/api/treatment-records` | `/api/booking-history` |

### 7.2 New API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hotel` | Get hotel info |
| PATCH | `/api/hotel` | Update hotel info (Super Admin) |
| GET/POST | `/api/reservations` | List/create reservations |
| GET/PUT/DELETE | `/api/reservations/:id` | Manage reservation |
| POST | `/api/reservations/:id/check-in` | Check-in guest |
| POST | `/api/reservations/:id/check-out` | Check-out guest |
| GET/POST | `/api/room-types` | List/create room types |
| GET/POST | `/api/room-inventory` | Room status management |
| POST | `/api/room-service` | Create service order |
| GET | `/api/stay-packages` | List available packages |

---

## 8. File Changes Summary

### 8.1 Models to Rename/Modify

| Current File | Action | New File |
|--------------|--------|----------|
| `Clinic.ts` | Rename + Modify | `Hotel.ts` |
| `Appointment.ts` | Rename + Modify | `Reservation.ts` |
| `TreatmentType.ts` | Rename + Modify | `RoomType.ts` |
| `TreatmentPlan.ts` | Rename + Modify | `StayPackage.ts` |
| `Prescription.ts` | Rename + Modify | `RoomServiceOrder.ts` |
| `DentalChart.ts` | Rename + Modify | `RoomInventory.ts` |
| `TreatmentRecord.ts` | Rename + Modify | `BookingHistory.ts` |
| `User.ts` | Modify | Update roles & fields |

### 8.2 Landing Pages to Modify

| Path | Changes |
|------|---------|
| `(landing)/page.tsx` | Hotel hero, rooms, amenities |
| `(landing)/about/page.tsx` | About the hotel |
| `(landing)/services/*` | → `/rooms/*` |
| `(landing)/clinic/page.tsx` | → `/facilities/page.tsx` |
| `(landing)/appointment/page.tsx` | → `/booking/page.tsx` |
| `(landing)/testimonials/*` | → `/reviews/*` |

### 8.3 Webapp Pages to Modify

| Path | Changes |
|------|---------|
| `(webapp)/admin/*` | All dental → hotel terminology |
| `(webapp)/frontdesk/*` | → `(webapp)/receptionist/*` |
| `(webapp)/user/*` | → `(webapp)/guest/*` |
| `(webapp)/super-admin/clinic/*` | → `(webapp)/super-admin/hotel/*` |

### 8.4 Components to Modify

| Component | Changes |
|-----------|---------|
| `Sidebar.tsx` | Update navigation labels |
| `SuperAdminSidebar.tsx` | Clinic → Hotel |
| `AppointmentForm.tsx` | → ReservationForm |
| `DentalChart3D.tsx` | → RoomFloorMap or remove |
| `Footer.tsx` | Update clinic → hotel |
| All forms/tables | Update field names |

### 8.5 Data Files to Modify

| File | Changes |
|------|---------|
| `src/data/siteData.json` | Complete hotel data |
| `seed.ts` | Update seeding logic |

---

## 9. Implementation Phases

### Phase 1: Core Data Models & API (Priority)
- [ ] Create Hotel model (from Clinic)
- [ ] Create RoomType model (from TreatmentType)
- [ ] Create Reservation model (from Appointment)
- [ ] Update User model with Guest role
- [ ] Create corresponding API routes
- [ ] Update seed script

### Phase 2: CMS Backend
- [ ] `/api/hotel` endpoints (GET/PATCH)
- [ ] Update `/super-admin/hotel` page
- [ ] Ensure real-time updates work

### Phase 3: Landing Pages
- [ ] Update siteData.json with hotel data
- [ ] Transform all landing pages
- [ ] Update navigation
- [ ] Update Footer, Header components

### Phase 4: Admin/CRM Portal
- [ ] Update admin dashboard
- [ ] Transform reservations management
- [ ] Transform guests management
- [ ] Update room types management
- [ ] Update payments/billing

### Phase 5: Receptionist Portal
- [ ] Rename frontdesk → receptionist
- [ ] Update all pages and navigation
- [ ] Quick check-in/check-out flows

### Phase 6: Guest Portal
- [ ] Rename user → guest
- [ ] Update booking flow
- [ ] Update guest dashboard
- [ ] Stay history page

### Phase 7: Cleanup & Polish
- [ ] Search and replace any remaining dental terms
- [ ] Test all flows end-to-end
- [ ] Update all error messages
- [ ] Final UI polish

---

## 10. Verification Plan

### 10.1 Automated Verification

```bash
# Build verification - ensures no TypeScript errors
npm run build

# Search for remaining dental terms
grep -rn "dental\|dentist\|clinic\|patient\|tooth\|treatment" src/ --include="*.tsx" --include="*.ts" | grep -v "// legacy"
```

### 10.2 Manual Testing Checklist

#### Landing Pages
- [ ] Visit `/` - verify hotel homepage
- [ ] Visit `/about` - verify hotel about page
- [ ] Visit `/rooms` - verify room listings
- [ ] Visit `/facilities` - verify amenities
- [ ] Visit `/booking` - verify booking form
- [ ] Visit `/reviews` - verify reviews
- [ ] Visit `/contact` - verify contact info

#### Super Admin CMS
- [ ] Login as Super Admin
- [ ] Navigate to `/super-admin/hotel`
- [ ] Edit hotel name and save
- [ ] Verify landing page updates in real-time
- [ ] Edit all hotel fields and verify visibility toggles

#### Admin Portal
- [ ] Login as Admin
- [ ] Dashboard shows hotel metrics
- [ ] Manage room types
- [ ] Create/edit reservations
- [ ] Manage guests
- [ ] View payments

#### Receptionist Portal
- [ ] Login as Receptionist
- [ ] View today's arrivals
- [ ] Check-in a guest
- [ ] Check-out a guest

#### Guest Portal
- [ ] Register as guest
- [ ] Book a room
- [ ] View reservations
- [ ] Access stay history

---

## Appendix: Image/Media Handling

Since the budget doesn't allow file uploads, all images will be handled via public URLs:

### Supported URL Sources
- Direct image URLs (`.jpg`, `.png`, `.webp`)
- Unsplash URLs (free stock photos)
- Imgur hosted images
- Any publicly accessible image URL

### Implementation
- All image fields accept URLs only
- URL validation on frontend and backend
- Placeholder images for missing URLs
- Lazy loading for gallery images

---

> [!IMPORTANT]
> This transformation is extensive and will modify the majority of the codebase. Please review all sections carefully before approving.

---

**Document Status**: Awaiting Approval  
**Next Steps**: Upon approval, begin Phase 1 implementation
