import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import TreatmentRecord, { TreatmentRecordStatus } from '@/models/TreatmentRecord';
import { withAuth, withStaffAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';
import mongoose from 'mongoose';

/**
 * GET /api/treatment-records/:id
 * Get a single treatment record by ID
 */
async function handleGet(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { id } = await context.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { error: 'Invalid record ID' },
                { status: 400 }
            );
        }

        const record = await TreatmentRecord.findById(id)
            .populate('patientId', 'name mobileNumber email')
            .populate('performedBy', 'name')
            .populate('treatmentTypeId', 'name price')
            .populate('appointmentId', 'appointmentDateTime treatmentType status')
            .populate('treatmentPlanId', 'planNumber name status')
            .populate('prescriptions', 'prescriptionNumber diagnosis status')
            .lean();

        if (!record) {
            return NextResponse.json(
                { error: 'Treatment record not found' },
                { status: 404 }
            );
        }

        // Check access for patients - they can only view their own records
        if (user.role === UserRole.USER) {
            const patientId = (record.patientId as { _id: mongoose.Types.ObjectId })?._id?.toString();
            if (patientId !== user.userId) {
                return NextResponse.json(
                    { error: 'Forbidden - You can only view your own treatment records' },
                    { status: 403 }
                );
            }
        }

        logger.info('Treatment record fetched', { recordId: id });

        return NextResponse.json({
            success: true,
            data: record,
        });
    } catch (error) {
        logger.error('Error fetching treatment record:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/treatment-records/:id
 * Update a treatment record (Admin/Staff only)
 */
async function handlePut(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { id } = await context.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { error: 'Invalid record ID' },
                { status: 400 }
            );
        }

        const existingRecord = await TreatmentRecord.findById(id);
        if (!existingRecord) {
            return NextResponse.json(
                { error: 'Treatment record not found' },
                { status: 404 }
            );
        }

        const body = await request.json();
        const {
            treatmentName,
            toothNumbers,
            surfaces,
            procedure,
            prescriptions,
            fee,
            followUpRequired,
            followUpDate,
            followUpNotes,
            status,
            performedAt,
        } = body;

        // Validation
        if (treatmentName !== undefined && !treatmentName) {
            return NextResponse.json(
                { error: 'Treatment name cannot be empty' },
                { status: 400 }
            );
        }

        if (procedure) {
            if (procedure.chiefComplaint !== undefined && !procedure.chiefComplaint) {
                return NextResponse.json(
                    { error: 'Chief complaint cannot be empty' },
                    { status: 400 }
                );
            }
            if (procedure.diagnosis !== undefined && !procedure.diagnosis) {
                return NextResponse.json(
                    { error: 'Diagnosis cannot be empty' },
                    { status: 400 }
                );
            }
        }

        // Build update object
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const updateData: any = {};

        if (treatmentName !== undefined) updateData.treatmentName = treatmentName;
        if (toothNumbers !== undefined) updateData.toothNumbers = toothNumbers;
        if (surfaces !== undefined) updateData.surfaces = surfaces;
        if (prescriptions !== undefined) updateData.prescriptions = prescriptions;
        if (fee !== undefined) updateData.fee = fee;
        if (followUpRequired !== undefined) updateData.followUpRequired = followUpRequired;
        if (followUpDate !== undefined) updateData.followUpDate = followUpDate ? new Date(followUpDate) : null;
        if (followUpNotes !== undefined) updateData.followUpNotes = followUpNotes;
        if (status !== undefined) updateData.status = status;
        if (performedAt !== undefined) updateData.performedAt = new Date(performedAt);

        // Handle procedure updates
        if (procedure) {
            if (procedure.chiefComplaint !== undefined) {
                updateData['procedure.chiefComplaint'] = procedure.chiefComplaint;
            }
            if (procedure.diagnosis !== undefined) {
                updateData['procedure.diagnosis'] = procedure.diagnosis;
            }
            if (procedure.procedureNotes !== undefined) {
                updateData['procedure.procedureNotes'] = procedure.procedureNotes;
            }
            if (procedure.materialsUsed !== undefined) {
                updateData['procedure.materialsUsed'] = procedure.materialsUsed;
            }
            if (procedure.complications !== undefined) {
                updateData['procedure.complications'] = procedure.complications;
            }
        }

        const updatedRecord = await TreatmentRecord.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        )
            .populate('patientId', 'name mobileNumber email')
            .populate('performedBy', 'name')
            .populate('treatmentTypeId', 'name');

        logger.info(`Treatment record updated: ${updatedRecord?.recordNumber} by ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            data: updatedRecord,
        });
    } catch (error) {
        logger.error('Error updating treatment record:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/treatment-records/:id
 * Delete/Cancel a treatment record (Admin/Staff only)
 */
async function handleDelete(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { id } = await context.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { error: 'Invalid record ID' },
                { status: 400 }
            );
        }

        const record = await TreatmentRecord.findById(id);
        if (!record) {
            return NextResponse.json(
                { error: 'Treatment record not found' },
                { status: 404 }
            );
        }

        // Instead of hard delete, mark as cancelled
        record.status = TreatmentRecordStatus.CANCELLED;
        await record.save();

        logger.info(`Treatment record cancelled: ${record.recordNumber} by ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            message: 'Treatment record cancelled successfully',
        });
    } catch (error) {
        logger.error('Error deleting treatment record:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET is available for all authenticated users (patients see only their own)
export const GET = withAuth(handleGet);
// PUT and DELETE are only for Admin and Front Desk
export const PUT = withStaffAuth(handlePut);
export const DELETE = withStaffAuth(handleDelete);
