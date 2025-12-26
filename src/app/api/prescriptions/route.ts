import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Prescription, { PrescriptionStatus, generatePrescriptionNumber } from '@/models/Prescription';
import { withAuth, withStaffAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

/**
 * GET /api/prescriptions
 * List prescriptions with pagination, search, and filters
 */
async function handleGet(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { searchParams } = new URL(request.url);

        // Pagination
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const skip = (page - 1) * limit;

        // Filters
        const search = searchParams.get('search') || '';
        const status = searchParams.get('status') || '';
        const patientId = searchParams.get('patientId') || '';
        const startDate = searchParams.get('startDate') || '';
        const endDate = searchParams.get('endDate') || '';

        // Build query
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const query: any = {};

        // If user is a patient, only show their prescriptions
        if (user.role === UserRole.USER) {
            query.patientId = user.userId;
        } else if (patientId) {
            query.patientId = patientId;
        }

        if (status && status !== 'all') {
            query.status = status;
        }

        if (startDate) {
            query.createdAt = { ...query.createdAt, $gte: new Date(startDate) };
        }

        if (endDate) {
            const endDateObj = new Date(endDate);
            endDateObj.setHours(23, 59, 59, 999);
            query.createdAt = { ...query.createdAt, $lte: endDateObj };
        }

        // Search in prescription number or diagnosis
        if (search) {
            query.$or = [
                { prescriptionNumber: { $regex: search, $options: 'i' } },
                { diagnosis: { $regex: search, $options: 'i' } },
            ];
        }

        // Execute query
        const [prescriptions, total] = await Promise.all([
            Prescription.find(query)
                .populate('patientId', 'name mobileNumber email')
                .populate('prescribedBy', 'name')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Prescription.countDocuments(query),
        ]);

        logger.info('Prescriptions fetched', { count: prescriptions.length, page, limit });

        return NextResponse.json({
            success: true,
            data: prescriptions,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        logger.error('Error fetching prescriptions:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/prescriptions
 * Create a new prescription (Admin/Staff only)
 */
async function handlePost(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();

        const body = await request.json();
        const {
            patientId,
            appointmentId,
            diagnosis,
            medications,
            instructions,
            dietaryAdvice,
            warnings,
            validUntil,
        } = body;

        // Validation
        if (!patientId) {
            return NextResponse.json(
                { error: 'Patient is required' },
                { status: 400 }
            );
        }

        if (!diagnosis) {
            return NextResponse.json(
                { error: 'Diagnosis is required' },
                { status: 400 }
            );
        }

        if (!medications || !Array.isArray(medications) || medications.length === 0) {
            return NextResponse.json(
                { error: 'At least one medication is required' },
                { status: 400 }
            );
        }

        // Validate each medication
        for (let i = 0; i < medications.length; i++) {
            const med = medications[i];
            if (!med.medicationName) {
                return NextResponse.json(
                    { error: `Medication ${i + 1}: Name is required` },
                    { status: 400 }
                );
            }
            if (!med.dosage) {
                return NextResponse.json(
                    { error: `Medication ${i + 1}: Dosage is required` },
                    { status: 400 }
                );
            }
            if (!med.frequency) {
                return NextResponse.json(
                    { error: `Medication ${i + 1}: Frequency is required` },
                    { status: 400 }
                );
            }
            if (!med.duration) {
                return NextResponse.json(
                    { error: `Medication ${i + 1}: Duration is required` },
                    { status: 400 }
                );
            }
            if (!med.quantity || med.quantity < 1) {
                return NextResponse.json(
                    { error: `Medication ${i + 1}: Quantity must be at least 1` },
                    { status: 400 }
                );
            }
        }

        if (!validUntil) {
            return NextResponse.json(
                { error: 'Valid until date is required' },
                { status: 400 }
            );
        }

        // Generate prescription number
        const prescriptionNumber = await generatePrescriptionNumber();

        // Create prescription
        const prescription = await Prescription.create({
            prescriptionNumber,
            patientId,
            prescribedBy: user.userId,
            appointmentId,
            diagnosis,
            medications,
            instructions,
            dietaryAdvice,
            warnings,
            validUntil: new Date(validUntil),
            status: PrescriptionStatus.ACTIVE,
        });

        // Populate for response
        await prescription.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'prescribedBy', select: 'name' },
        ]);

        logger.info(`Prescription created: ${prescription.prescriptionNumber} by ${user.mobileNumber}`);

        return NextResponse.json(
            {
                success: true,
                data: prescription,
            },
            { status: 201 }
        );
    } catch (error) {
        logger.error('Error creating prescription:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET is available for all authenticated users (patients see only their own)
export const GET = withAuth(handleGet);
// POST is only for Admin and Front Desk
export const POST = withStaffAuth(handlePost);
