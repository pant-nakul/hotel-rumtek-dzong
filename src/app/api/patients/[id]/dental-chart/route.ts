import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import DentalChart, { FDI_TOOTH_NUMBERS, ToothStatus } from '@/models/DentalChart';
import User, { UserRole } from '@/models/User';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import logger from '@/lib/logger';

/**
 * GET /api/patients/[id]/dental-chart
 * Get patient's dental chart (creates empty one if not exists)
 */
async function handleGet(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const params = await context.params;
        const patientId = params.id;

        // Validate patient exists
        const patient = await User.findById(patientId);
        if (!patient) {
            return NextResponse.json(
                { error: 'Patient not found' },
                { status: 404 }
            );
        }

        // Authorization: Admin/Staff can view any, patient can only view their own
        if (user.role === UserRole.USER && user.userId !== patientId) {
            return NextResponse.json(
                { error: 'Unauthorized to view this dental chart' },
                { status: 403 }
            );
        }

        // Get or create dental chart
        let dentalChart = await DentalChart.findOne({ patientId })
            .populate('lastUpdatedBy', 'name')
            .lean();

        if (!dentalChart) {
            // Initialize a new chart with all teeth
            const teeth = FDI_TOOTH_NUMBERS.map((toothNumber) => ({
                toothNumber,
                status: ToothStatus.PRESENT,
                conditions: [],
            }));

            const newChart = new DentalChart({
                patientId,
                teeth,
                lastUpdatedBy: user.userId,
            });
            await newChart.save();
            await newChart.populate('lastUpdatedBy', 'name');
            dentalChart = newChart.toObject();

            logger.info(`Dental chart initialized for patient ${patientId}`);
        }

        // Include patient info
        const response = {
            ...dentalChart,
            patient: {
                _id: patient._id,
                name: patient.name,
                mobileNumber: patient.mobileNumber,
                email: patient.email,
            },
        };

        return NextResponse.json({
            success: true,
            data: response,
        });
    } catch (error) {
        logger.error('Error fetching dental chart:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/patients/[id]/dental-chart
 * Update dental chart (tooth status, notes) - Admin/Staff only
 */
async function handlePut(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const params = await context.params;
        const patientId = params.id;

        // Only Admin/Staff can update
        if (user.role === UserRole.USER) {
            return NextResponse.json(
                { error: 'Unauthorized to update dental chart' },
                { status: 403 }
            );
        }

        // Validate patient exists
        const patient = await User.findById(patientId);
        if (!patient) {
            return NextResponse.json(
                { error: 'Patient not found' },
                { status: 404 }
            );
        }

        const body = await request.json();
        const { toothNumber, status, notes } = body;

        // Validate tooth number if provided
        if (toothNumber && !FDI_TOOTH_NUMBERS.includes(toothNumber)) {
            return NextResponse.json(
                { error: 'Invalid tooth number' },
                { status: 400 }
            );
        }

        // Find or create chart
        let dentalChart = await DentalChart.findOne({ patientId });

        if (!dentalChart) {
            // Initialize a new chart
            const teeth = FDI_TOOTH_NUMBERS.map((num) => ({
                toothNumber: num,
                status: ToothStatus.PRESENT,
                conditions: [],
            }));

            dentalChart = new DentalChart({
                patientId,
                teeth,
                lastUpdatedBy: user.userId,
            });
        }

        // Update specific tooth if toothNumber provided
        if (toothNumber) {
            const toothIndex = dentalChart.teeth.findIndex(
                (t) => t.toothNumber === toothNumber
            );

            if (toothIndex === -1) {
                return NextResponse.json(
                    { error: 'Tooth not found in chart' },
                    { status: 404 }
                );
            }

            if (status) {
                dentalChart.teeth[toothIndex].status = status;
            }
            if (notes !== undefined) {
                dentalChart.teeth[toothIndex].notes = notes;
            }
        }

        dentalChart.lastUpdatedBy = user.userId as unknown as typeof dentalChart.lastUpdatedBy;
        await dentalChart.save();
        await dentalChart.populate('lastUpdatedBy', 'name');

        logger.info(`Dental chart updated for patient ${patientId} by ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            data: dentalChart,
        });
    } catch (error) {
        logger.error('Error updating dental chart:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const GET = withAuth(handleGet);
export const PUT = withAuth(handlePut);
