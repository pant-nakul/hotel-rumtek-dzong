import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Feedback, { FeedbackStatus } from '@/models/Feedback';
import { withAdminAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import logger from '@/lib/logger';

/**
 * POST /api/feedback/:id/response
 * Add admin response to feedback (Admin only)
 */
async function handlePost(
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
        const { response } = body;

        if (!response || typeof response !== 'string' || response.trim().length === 0) {
            return NextResponse.json(
                { error: 'Response text is required' },
                { status: 400 }
            );
        }

        // Update feedback with admin response
        feedback.adminResponse = response.trim();
        feedback.adminRespondedAt = new Date();
        feedback.adminRespondedBy = user.userId as unknown as typeof feedback.adminRespondedBy;

        // Update status to reviewed if it was pending
        if (feedback.status === FeedbackStatus.PENDING) {
            feedback.status = FeedbackStatus.REVIEWED;
        }

        await feedback.save();

        // Populate for response
        await feedback.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'dentistId', select: 'name' },
            { path: 'appointmentId', select: 'date treatmentType' },
            { path: 'adminRespondedBy', select: 'name' },
        ]);

        logger.info(`Admin response added to feedback: ${feedback.feedbackNumber} by admin ${user.mobileNumber}`);

        return NextResponse.json({
            success: true,
            data: feedback,
        });
    } catch (error) {
        logger.error('Error adding admin response:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Only Admin can add responses
export const POST = withAdminAuth(handlePost);
