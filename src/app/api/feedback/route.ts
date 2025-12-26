import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Feedback, { FeedbackStatus, generateFeedbackNumber } from '@/models/Feedback';
import Appointment, { AppointmentStatus } from '@/models/Appointment';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

/**
 * GET /api/feedback
 * List feedback with pagination, search, and filters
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
        const dentistId = searchParams.get('dentistId') || '';
        const appointmentId = searchParams.get('appointmentId') || '';
        const startDate = searchParams.get('startDate') || '';
        const endDate = searchParams.get('endDate') || '';
        const minRating = searchParams.get('minRating') || '';
        const maxRating = searchParams.get('maxRating') || '';
        const isPublished = searchParams.get('isPublished') || '';

        // Build query
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const query: any = {};

        // If user is a patient, only show their feedback
        if (user.role === UserRole.USER) {
            query.patientId = user.userId;
        } else if (patientId) {
            query.patientId = patientId;
        }

        if (dentistId) {
            query.dentistId = dentistId;
        }

        if (appointmentId) {
            query.appointmentId = appointmentId;
        }

        if (status && status !== 'all') {
            query.status = status;
        }

        if (isPublished === 'true') {
            query.isPublished = true;
        } else if (isPublished === 'false') {
            query.isPublished = false;
        }

        if (startDate) {
            query.submittedAt = { ...query.submittedAt, $gte: new Date(startDate) };
        }

        if (endDate) {
            const endDateObj = new Date(endDate);
            endDateObj.setHours(23, 59, 59, 999);
            query.submittedAt = { ...query.submittedAt, $lte: endDateObj };
        }

        if (minRating) {
            query['ratings.overall'] = { ...query['ratings.overall'], $gte: parseInt(minRating) };
        }

        if (maxRating) {
            query['ratings.overall'] = { ...query['ratings.overall'], $lte: parseInt(maxRating) };
        }

        // Search in feedback text or feedback number
        if (search) {
            query.$or = [
                { feedbackNumber: { $regex: search, $options: 'i' } },
                { feedback: { $regex: search, $options: 'i' } },
            ];
        }

        // Execute query
        const [feedbacks, total] = await Promise.all([
            Feedback.find(query)
                .populate('patientId', 'name mobileNumber email')
                .populate('dentistId', 'name')
                .populate('appointmentId', 'date treatmentType')
                .populate('adminRespondedBy', 'name')
                .sort({ submittedAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Feedback.countDocuments(query),
        ]);

        logger.info('Feedback fetched', { count: feedbacks.length, page, limit });

        return NextResponse.json({
            success: true,
            data: feedbacks,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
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
 * POST /api/feedback
 * Submit new feedback (Patient only)
 */
async function handlePost(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();

        // Only patients can submit feedback
        if (user.role !== UserRole.USER) {
            return NextResponse.json(
                { error: 'Only patients can submit feedback' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const {
            appointmentId,
            ratings,
            npsScore,
            feedback,
            wouldRecommend,
            visitAgain,
            publishConsent,
        } = body;

        // Validation
        if (!appointmentId) {
            return NextResponse.json(
                { error: 'Appointment is required' },
                { status: 400 }
            );
        }

        // Check if appointment exists and belongs to this patient
        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) {
            return NextResponse.json(
                { error: 'Appointment not found' },
                { status: 404 }
            );
        }

        if (appointment.patientId.toString() !== user.userId) {
            return NextResponse.json(
                { error: 'You can only submit feedback for your own appointments' },
                { status: 403 }
            );
        }

        // Check if appointment is completed
        if (appointment.status !== AppointmentStatus.COMPLETED) {
            return NextResponse.json(
                { error: 'You can only submit feedback for completed appointments' },
                { status: 400 }
            );
        }

        // Check if feedback already exists for this appointment
        const existingFeedback = await Feedback.findOne({ appointmentId });
        if (existingFeedback) {
            return NextResponse.json(
                { error: 'Feedback has already been submitted for this appointment' },
                { status: 400 }
            );
        }

        // Validate ratings
        if (!ratings || typeof ratings !== 'object') {
            return NextResponse.json(
                { error: 'Ratings are required' },
                { status: 400 }
            );
        }

        const ratingFields = ['overall', 'cleanliness', 'waitTime', 'staffBehavior', 'treatmentExplanation', 'valueForMoney'];
        for (const field of ratingFields) {
            if (ratings[field] === undefined || ratings[field] < 1 || ratings[field] > 5) {
                return NextResponse.json(
                    { error: `${field} rating must be between 1 and 5` },
                    { status: 400 }
                );
            }
        }

        // Validate NPS score
        if (npsScore === undefined || npsScore < 0 || npsScore > 10) {
            return NextResponse.json(
                { error: 'NPS score must be between 0 and 10' },
                { status: 400 }
            );
        }

        // Generate feedback number
        const feedbackNumber = await generateFeedbackNumber();

        // Create feedback
        const newFeedback = await Feedback.create({
            feedbackNumber,
            patientId: user.userId,
            appointmentId,
            dentistId: appointment.createdBy, // Use createdBy (the staff who handled the appointment)
            ratings,
            npsScore,
            feedback: feedback || '',
            wouldRecommend: wouldRecommend || false,
            visitAgain: visitAgain || false,
            publishConsent: publishConsent || false,
            status: FeedbackStatus.PENDING,
            submittedAt: new Date(),
        });

        // Populate for response
        await newFeedback.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'dentistId', select: 'name' },
            { path: 'appointmentId', select: 'date treatmentType' },
        ]);

        logger.info(`Feedback submitted: ${newFeedback.feedbackNumber} by patient ${user.mobileNumber}`);

        return NextResponse.json(
            {
                success: true,
                data: newFeedback,
            },
            { status: 201 }
        );
    } catch (error) {
        logger.error('Error submitting feedback:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET is available for all authenticated users (patients see only their own)
export const GET = withAuth(handleGet);
// POST is only for authenticated users (validated inside handler for patients only)
export const POST = withAuth(handlePost);
