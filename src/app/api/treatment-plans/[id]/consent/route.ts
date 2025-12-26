import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import TreatmentPlan, { TreatmentPlanStatus } from '@/models/TreatmentPlan';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

/**
 * POST /api/treatment-plans/:id/consent
 * Patient gives consent to a proposed treatment plan
 */
async function handlePost(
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

        // Only patients can give consent
        if (user.role !== UserRole.USER) {
            return NextResponse.json(
                { error: 'Only patients can give consent to treatment plans' },
                { status: 403 }
            );
        }

        // Check if this is the patient's plan
        if (plan.patientId.toString() !== user.userId) {
            return NextResponse.json(
                { error: 'You can only give consent to your own treatment plans' },
                { status: 403 }
            );
        }

        // Can only consent to proposed plans
        if (plan.status !== TreatmentPlanStatus.PROPOSED) {
            return NextResponse.json(
                { error: `Cannot give consent to a plan in "${plan.status}" status. Only "proposed" plans can be consented.` },
                { status: 400 }
            );
        }

        // Already consented
        if (plan.consentGiven) {
            return NextResponse.json(
                { error: 'Consent has already been given for this plan' },
                { status: 400 }
            );
        }

        // Record consent and move to accepted status
        plan.consentGiven = true;
        plan.consentGivenAt = new Date();
        plan.status = TreatmentPlanStatus.ACCEPTED;
        await plan.save();

        // Populate for response
        await plan.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'dentistId', select: 'name' },
        ]);

        logger.info(`Treatment plan consent given: ${plan.planNumber} by patient ${user.userId}`);

        return NextResponse.json({
            success: true,
            data: plan,
            message: 'Consent recorded successfully. Treatment plan is now accepted.',
        });
    } catch (error) {
        logger.error('Error recording consent:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const POST = withAuth(handlePost);
