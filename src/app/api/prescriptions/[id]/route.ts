import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Prescription, { PrescriptionStatus } from '@/models/Prescription';
import { withAuth, withStaffAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

/**
 * GET /api/prescriptions/[id]
 * Get a single prescription by ID
 */
async function handleGet(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        const { id } = await context.params;
        await connectDB();

        const prescription = await Prescription.findById(id)
            .populate('patientId', 'name mobileNumber email address dateOfBirth gender')
            .populate('prescribedBy', 'name')
            .populate('appointmentId', 'appointmentDateTime treatmentType')
            .lean();

        if (!prescription) {
            return NextResponse.json(
                { error: 'Prescription not found' },
                { status: 404 }
            );
        }

        // Check access: patients can only view their own prescriptions
        if (user.role === UserRole.USER && prescription.patientId._id.toString() !== user.userId) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        return NextResponse.json({
            success: true,
            data: prescription,
        });
    } catch (error) {
        logger.error('Error fetching prescription:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/prescriptions/[id]
 * Update a prescription (Admin/Staff only)
 */
async function handlePut(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        const { id } = await context.params;
        await connectDB();

        const prescription = await Prescription.findById(id);

        if (!prescription) {
            return NextResponse.json(
                { error: 'Prescription not found' },
                { status: 404 }
            );
        }

        const body = await request.json();
        const {
            diagnosis,
            medications,
            instructions,
            dietaryAdvice,
            warnings,
            validUntil,
            status,
            dispensedAt,
            dispensedBy,
        } = body;

        // Update fields if provided
        if (diagnosis !== undefined) prescription.diagnosis = diagnosis;
        if (medications !== undefined) {
            if (!Array.isArray(medications) || medications.length === 0) {
                return NextResponse.json(
                    { error: 'At least one medication is required' },
                    { status: 400 }
                );
            }
            prescription.medications = medications;
        }
        if (instructions !== undefined) prescription.instructions = instructions;
        if (dietaryAdvice !== undefined) prescription.dietaryAdvice = dietaryAdvice;
        if (warnings !== undefined) prescription.warnings = warnings;
        if (validUntil !== undefined) prescription.validUntil = new Date(validUntil);
        if (status !== undefined) {
            if (!Object.values(PrescriptionStatus).includes(status)) {
                return NextResponse.json(
                    { error: 'Invalid status' },
                    { status: 400 }
                );
            }
            prescription.status = status;
        }
        if (dispensedAt !== undefined) prescription.dispensedAt = new Date(dispensedAt);
        if (dispensedBy !== undefined) prescription.dispensedBy = dispensedBy;

        await prescription.save();

        // Populate for response
        await prescription.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'prescribedBy', select: 'name' },
        ]);

        logger.info(`Prescription updated: ${prescription.prescriptionNumber} by ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            data: prescription,
        });
    } catch (error) {
        logger.error('Error updating prescription:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/prescriptions/[id]
 * Cancel a prescription (soft delete)
 */
async function handleDelete(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        const { id } = await context.params;
        await connectDB();

        const prescription = await Prescription.findById(id);

        if (!prescription) {
            return NextResponse.json(
                { error: 'Prescription not found' },
                { status: 404 }
            );
        }

        // Soft delete by setting status to cancelled
        prescription.status = PrescriptionStatus.CANCELLED;
        await prescription.save();

        logger.info(`Prescription cancelled: ${prescription.prescriptionNumber} by ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            message: 'Prescription cancelled successfully',
        });
    } catch (error) {
        logger.error('Error cancelling prescription:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET is available for all authenticated users (with access control)
export const GET = withAuth(handleGet);
// PUT and DELETE are only for Admin and Front Desk
export const PUT = withStaffAuth(handlePut);
export const DELETE = withStaffAuth(handleDelete);
