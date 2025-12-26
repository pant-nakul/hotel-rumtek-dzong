import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import TreatmentPlan, { TreatmentPlanStatus, validStatusTransitions } from '@/models/TreatmentPlan';
import { withStaffAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import logger from '@/lib/logger';

/**
 * PUT /api/treatment-plans/:id/status
 * Update treatment plan status with validation
 */
async function handlePut(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { id } = await context.params;
        const body = await request.json();
        const { status: newStatus } = body;

        if (!newStatus) {
            return NextResponse.json(
                { error: 'New status is required' },
                { status: 400 }
            );
        }

        // Validate status value
        if (!Object.values(TreatmentPlanStatus).includes(newStatus)) {
            return NextResponse.json(
                { error: 'Invalid status value' },
                { status: 400 }
            );
        }

        const plan = await TreatmentPlan.findById(id);

        if (!plan) {
            return NextResponse.json(
                { error: 'Treatment plan not found' },
                { status: 404 }
            );
        }

        // Check if transition is valid
        const allowedTransitions = validStatusTransitions[plan.status as TreatmentPlanStatus];
        if (!allowedTransitions.includes(newStatus)) {
            return NextResponse.json(
                { error: `Cannot transition from "${plan.status}" to "${newStatus}"` },
                { status: 400 }
            );
        }

        // Update status
        plan.status = newStatus;
        await plan.save();

        // Populate for response
        await plan.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'dentistId', select: 'name' },
        ]);

        logger.info(`Treatment plan status updated: ${plan.planNumber} to ${newStatus} by ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            data: plan,
        });
    } catch (error) {
        logger.error('Error updating treatment plan status:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const PUT = withStaffAuth(handlePut);
