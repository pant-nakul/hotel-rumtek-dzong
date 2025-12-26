import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Feedback, { FeedbackStatus, getNPSCategory } from '@/models/Feedback';
import { withAdminAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import logger from '@/lib/logger';

/**
 * GET /api/feedback/analytics
 * Get feedback analytics (Admin only)
 */
async function handleGet(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const { searchParams } = new URL(request.url);

        // Filters
        const startDate = searchParams.get('startDate') || '';
        const endDate = searchParams.get('endDate') || '';
        const dentistId = searchParams.get('dentistId') || '';

        // Build date filter
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const dateFilter: any = {};
        if (startDate) {
            dateFilter.$gte = new Date(startDate);
        }
        if (endDate) {
            const endDateObj = new Date(endDate);
            endDateObj.setHours(23, 59, 59, 999);
            dateFilter.$lte = endDateObj;
        }

        // Build match query
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const matchQuery: any = {
            status: { $ne: FeedbackStatus.ARCHIVED },
        };

        if (Object.keys(dateFilter).length > 0) {
            matchQuery.submittedAt = dateFilter;
        }

        if (dentistId) {
            matchQuery.dentistId = dentistId;
        }

        // Get all feedback for analytics
        const feedbacks = await Feedback.find(matchQuery).lean();

        // Calculate statistics
        const totalFeedback = feedbacks.length;

        if (totalFeedback === 0) {
            return NextResponse.json({
                success: true,
                data: {
                    totalFeedback: 0,
                    averageOverallRating: 0,
                    averageRatings: {
                        overall: 0,
                        cleanliness: 0,
                        waitTime: 0,
                        staffBehavior: 0,
                        treatmentExplanation: 0,
                        valueForMoney: 0,
                    },
                    nps: {
                        score: 0,
                        promoters: 0,
                        passives: 0,
                        detractors: 0,
                        promoterPercentage: 0,
                        passivePercentage: 0,
                        detractorPercentage: 0,
                    },
                    statusBreakdown: {
                        pending: 0,
                        reviewed: 0,
                        published: 0,
                        archived: 0,
                    },
                    wouldRecommend: { yes: 0, no: 0, percentage: 0 },
                    visitAgain: { yes: 0, no: 0, percentage: 0 },
                    publishedCount: 0,
                },
            });
        }

        // Calculate average ratings
        const ratingFields: (keyof typeof feedbacks[0]['ratings'])[] = ['overall', 'cleanliness', 'waitTime', 'staffBehavior', 'treatmentExplanation', 'valueForMoney'];
        const averageRatings: Record<string, number> = {};

        for (const field of ratingFields) {
            const sum = feedbacks.reduce((acc, f) => acc + (f.ratings[field] || 0), 0);
            averageRatings[field] = Number((sum / totalFeedback).toFixed(2));
        }

        // Calculate NPS
        let promoters = 0;
        let passives = 0;
        let detractors = 0;

        for (const feedback of feedbacks) {
            const category = getNPSCategory(feedback.npsScore);
            if (category === 'promoter') promoters++;
            else if (category === 'passive') passives++;
            else detractors++;
        }

        const promoterPercentage = (promoters / totalFeedback) * 100;
        const detractorPercentage = (detractors / totalFeedback) * 100;
        const npsScore = Math.round(promoterPercentage - detractorPercentage);

        // Calculate status breakdown
        const statusBreakdown = {
            pending: feedbacks.filter(f => f.status === FeedbackStatus.PENDING).length,
            reviewed: feedbacks.filter(f => f.status === FeedbackStatus.REVIEWED).length,
            published: feedbacks.filter(f => f.status === FeedbackStatus.PUBLISHED).length,
            archived: feedbacks.filter(f => f.status === FeedbackStatus.ARCHIVED).length,
        };

        // Calculate would recommend / visit again
        const wouldRecommendYes = feedbacks.filter(f => f.wouldRecommend).length;
        const visitAgainYes = feedbacks.filter(f => f.visitAgain).length;
        const publishedCount = feedbacks.filter(f => f.isPublished).length;

        // Recent feedback trends (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentFeedback = feedbacks.filter(f => new Date(f.submittedAt) >= sevenDaysAgo);
        const recentAverageRating = recentFeedback.length > 0
            ? Number((recentFeedback.reduce((acc, f) => acc + f.ratings.overall, 0) / recentFeedback.length).toFixed(2))
            : 0;

        logger.info('Feedback analytics fetched', { totalFeedback, npsScore });

        return NextResponse.json({
            success: true,
            data: {
                totalFeedback,
                averageOverallRating: averageRatings.overall,
                averageRatings,
                nps: {
                    score: npsScore,
                    promoters,
                    passives,
                    detractors,
                    promoterPercentage: Number(promoterPercentage.toFixed(1)),
                    passivePercentage: Number(((passives / totalFeedback) * 100).toFixed(1)),
                    detractorPercentage: Number(detractorPercentage.toFixed(1)),
                },
                statusBreakdown,
                wouldRecommend: {
                    yes: wouldRecommendYes,
                    no: totalFeedback - wouldRecommendYes,
                    percentage: Number(((wouldRecommendYes / totalFeedback) * 100).toFixed(1)),
                },
                visitAgain: {
                    yes: visitAgainYes,
                    no: totalFeedback - visitAgainYes,
                    percentage: Number(((visitAgainYes / totalFeedback) * 100).toFixed(1)),
                },
                publishedCount,
                recentTrend: {
                    count: recentFeedback.length,
                    averageRating: recentAverageRating,
                },
            },
        });
    } catch (error) {
        logger.error('Error fetching feedback analytics:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Only Admin can view analytics
export const GET = withAdminAuth(handleGet);
