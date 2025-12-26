import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import DentalChart from '@/models/DentalChart';
import { UserRole } from '@/models/User';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import logger from '@/lib/logger';
import mongoose from 'mongoose';

/**
 * DELETE /api/dental-chart/condition/[conditionId]
 * Remove a condition from a tooth - Admin/Staff only
 */
async function handleDelete(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const params = await context.params;
        const conditionId = params.conditionId;

        // Only Admin/Staff can delete conditions
        if (user.role === UserRole.USER) {
            return NextResponse.json(
                { error: 'Unauthorized to delete conditions' },
                { status: 403 }
            );
        }

        // Validate conditionId
        if (!mongoose.Types.ObjectId.isValid(conditionId)) {
            return NextResponse.json(
                { error: 'Invalid condition ID' },
                { status: 400 }
            );
        }

        // Find the chart containing this condition
        const dentalChart = await DentalChart.findOne({
            'teeth.conditions._id': new mongoose.Types.ObjectId(conditionId),
        });

        if (!dentalChart) {
            return NextResponse.json(
                { error: 'Condition not found' },
                { status: 404 }
            );
        }

        // Find and remove the condition
        let conditionRemoved = false;
        let removedFromTooth = '';

        for (const tooth of dentalChart.teeth) {
            const conditionIndex = tooth.conditions.findIndex(
                (c) => c._id?.toString() === conditionId
            );

            if (conditionIndex !== -1) {
                tooth.conditions.splice(conditionIndex, 1);
                conditionRemoved = true;
                removedFromTooth = tooth.toothNumber;
                break;
            }
        }

        if (!conditionRemoved) {
            return NextResponse.json(
                { error: 'Condition not found' },
                { status: 404 }
            );
        }

        dentalChart.lastUpdatedBy = new mongoose.Types.ObjectId(user.userId);
        await dentalChart.save();

        logger.info(
            `Condition ${conditionId} removed from tooth ${removedFromTooth} by ${user.mobileNumber}`
        );

        return NextResponse.json({
            success: true,
            message: 'Condition removed successfully',
            data: {
                removedConditionId: conditionId,
                toothNumber: removedFromTooth,
            },
        });
    } catch (error) {
        logger.error('Error deleting tooth condition:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const DELETE = withAuth(handleDelete);
