import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Feedback, { FeedbackStatus } from '@/models/Feedback';
import { withAuth, withAdminAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

/**
 * GET /api/feedback/:id
 * Get feedback details
 */
async function handleGet(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { id } = await context.params;

        const feedback = await Feedback.findById(id)
            .populate('patientId', 'name mobileNumber email')
            .populate('dentistId', 'name')
            .populate('appointmentId', 'date treatmentType status')
            .populate('adminRespondedBy', 'name')
            .lean();

        if (!feedback) {
            return NextResponse.json(
                { error: 'Feedback not found' },
                { status: 404 }
            );
        }

        // Patients can only view their own feedback
        if (user.role === UserRole.USER && feedback.patientId._id.toString() !== user.userId) {
            return NextResponse.json(
                { error: 'You can only view your own feedback' },
                { status: 403 }
            );
        }

        logger.info(`Feedback fetched: ${feedback.feedbackNumber}`);

        return NextResponse.json({
            success: true,
            data: feedback,
        });
    } catch (error) {
        logger.error('Error fetching feedback:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/feedback/:id
 * Update feedback (admin can update status/publish, patient can update their own feedback)
 */
async function handlePut(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { id } = await context.params;

        const feedback = await Feedback.findById(id);

        if (!feedback) {
            return NextResponse.json(
                { error: 'Feedback not found' },
                { status: 404 }
            );
        }

        const body = await request.json();

        // Patients can only update their own feedback and only certain fields
        if (user.role === UserRole.USER) {
            if (feedback.patientId.toString() !== user.userId) {
                return NextResponse.json(
                    { error: 'You can only update your own feedback' },
                    { status: 403 }
                );
            }

            // Patients can only update if feedback is still pending
            if (feedback.status !== FeedbackStatus.PENDING) {
                return NextResponse.json(
                    { error: 'You can only update feedback that is still pending' },
                    { status: 400 }
                );
            }

            // Only allow updating specific fields for patients
            const allowedFields = ['ratings', 'npsScore', 'feedback', 'wouldRecommend', 'visitAgain', 'publishConsent'];
            const updates: Record<string, unknown> = {};

            for (const field of allowedFields) {
                if (body[field] !== undefined) {
                    updates[field] = body[field];
                }
            }

            Object.assign(feedback, updates);
        } else {
            // Admin/Staff can update status and publish status
            const { status, isPublished } = body;

            if (status && Object.values(FeedbackStatus).includes(status)) {
                feedback.status = status;
            }

            if (isPublished !== undefined) {
                // Only allow publishing if patient gave consent
                if (isPublished && !feedback.publishConsent) {
                    return NextResponse.json(
                        { error: 'Cannot publish feedback without patient consent' },
                        { status: 400 }
                    );
                }

                feedback.isPublished = isPublished;
                if (isPublished && !feedback.publishedAt) {
                    feedback.publishedAt = new Date();
                }
            }
        }

        await feedback.save();

        // Populate for response
        await feedback.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'dentistId', select: 'name' },
            { path: 'appointmentId', select: 'date treatmentType' },
            { path: 'adminRespondedBy', select: 'name' },
        ]);

        logger.info(`Feedback updated: ${feedback.feedbackNumber} by ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            data: feedback,
        });
    } catch (error) {
        logger.error('Error updating feedback:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/feedback/:id
 * Archive feedback (Admin only)
 */
async function handleDelete(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { id } = await context.params;

        const feedback = await Feedback.findById(id);

        if (!feedback) {
            return NextResponse.json(
                { error: 'Feedback not found' },
                { status: 404 }
            );
        }

        // Archive the feedback instead of deleting
        feedback.status = FeedbackStatus.ARCHIVED;
        feedback.isPublished = false;
        await feedback.save();

        logger.info(`Feedback archived: ${feedback.feedbackNumber} by admin ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            message: 'Feedback archived successfully',
        });
    } catch (error) {
        logger.error('Error archiving feedback:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET is available for all authenticated users (patients see only their own)
export const GET = withAuth(handleGet);
// PUT is available for all authenticated users (with restrictions)
export const PUT = withAuth(handlePut);
// DELETE is only for Admin
export const DELETE = withAdminAuth(handleDelete);
