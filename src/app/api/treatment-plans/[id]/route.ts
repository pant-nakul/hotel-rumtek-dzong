import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import TreatmentPlan, { TreatmentPlanStatus } from '@/models/TreatmentPlan';
import { withAuth, withStaffAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

/**
 * GET /api/treatment-plans/:id
 * Get single treatment plan details
 */
async function handleGet(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { id } = await context.params;

        const plan = await TreatmentPlan.findById(id)
            .populate('patientId', 'name mobileNumber email dateOfBirth gender address')
            .populate('dentistId', 'name')
            .populate('phases.treatments.treatmentTypeId', 'name price')
            .lean();

        if (!plan) {
            return NextResponse.json(
                { error: 'Treatment plan not found' },
                { status: 404 }
            );
        }

        // Check access - patients can only view their own plans (and not drafts)
        if (user.role === UserRole.USER) {
            if (plan.patientId._id.toString() !== user.userId) {
                return NextResponse.json(
                    { error: 'Forbidden - You can only view your own treatment plans' },
                    { status: 403 }
                );
            }
            if (plan.status === 'draft') {
                return NextResponse.json(
                    { error: 'Treatment plan not found' },
                    { status: 404 }
                );
            }
        }

        logger.info(`Treatment plan fetched: ${plan.planNumber}`);

        return NextResponse.json({
            success: true,
            data: plan,
        });
    } catch (error) {
        logger.error('Error fetching treatment plan:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/treatment-plans/:id
 * Update treatment plan (only draft or proposed status)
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

        const plan = await TreatmentPlan.findById(id);

        if (!plan) {
            return NextResponse.json(
                { error: 'Treatment plan not found' },
                { status: 404 }
            );
        }

        // Only allow editing draft or proposed plans
        if (![TreatmentPlanStatus.DRAFT, TreatmentPlanStatus.PROPOSED].includes(plan.status)) {
            return NextResponse.json(
                { error: `Cannot edit plan in "${plan.status}" status` },
                { status: 400 }
            );
        }

        const {
            name,
            description,
            phases,
            notes,
            validUntil,
        } = body;

        // Update fields
        if (name !== undefined) plan.name = name.trim();
        if (description !== undefined) plan.description = description?.trim();
        if (notes !== undefined) plan.notes = notes?.trim();
        if (validUntil !== undefined) plan.validUntil = new Date(validUntil);

        // Update phases if provided
        if (phases && Array.isArray(phases)) {
            // Validate phases
            for (let i = 0; i < phases.length; i++) {
                const phase = phases[i];
                if (!phase.name || !phase.name.trim()) {
                    return NextResponse.json(
                        { error: `Phase ${i + 1}: Name is required` },
                        { status: 400 }
                    );
                }
                if (!phase.treatments || phase.treatments.length === 0) {
                    return NextResponse.json(
                        { error: `Phase ${i + 1}: At least one treatment is required` },
                        { status: 400 }
                    );
                }
            }

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            plan.phases = phases.map((phase: any, index: number) => ({
                ...phase,
                order: index + 1,
            })) as any;
        }

        await plan.save();

        // Populate for response
        await plan.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'dentistId', select: 'name' },
        ]);

        logger.info(`Treatment plan updated: ${plan.planNumber} by ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            data: plan,
        });
    } catch (error) {
        logger.error('Error updating treatment plan:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/treatment-plans/:id
 * Soft-delete (cancel) treatment plan
 */
async function handleDelete(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { id } = await context.params;

        const plan = await TreatmentPlan.findById(id);

        if (!plan) {
            return NextResponse.json(
                { error: 'Treatment plan not found' },
                { status: 404 }
            );
        }

        // Cannot cancel already cancelled or completed plans
        if (plan.status === TreatmentPlanStatus.CANCELLED) {
            return NextResponse.json(
                { error: 'Plan is already cancelled' },
                { status: 400 }
            );
        }

        if (plan.status === TreatmentPlanStatus.COMPLETED) {
            return NextResponse.json(
                { error: 'Cannot cancel a completed plan' },
                { status: 400 }
            );
        }

        plan.status = TreatmentPlanStatus.CANCELLED;
        await plan.save();

        logger.info(`Treatment plan cancelled: ${plan.planNumber} by ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            message: 'Treatment plan cancelled successfully',
        });
    } catch (error) {
        logger.error('Error cancelling treatment plan:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET is available for all authenticated users
export const GET = withAuth(handleGet);
// PUT and DELETE are only for Admin and Front Desk
export const PUT = withStaffAuth(handlePut);
export const DELETE = withStaffAuth(handleDelete);
