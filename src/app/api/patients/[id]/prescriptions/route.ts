import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Prescription from '@/models/Prescription';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

/**
 * GET /api/patients/[id]/prescriptions
 * Get all prescriptions for a specific patient
 */
async function handleGet(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        const { id: patientId } = await context.params;
        await connectDB();

        // Check access: patients can only view their own prescriptions
        if (user.role === UserRole.USER && patientId !== user.userId) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const skip = (page - 1) * limit;

        const [prescriptions, total] = await Promise.all([
            Prescription.find({ patientId })
                .populate('prescribedBy', 'name')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Prescription.countDocuments({ patientId }),
        ]);

        logger.info('Patient prescriptions fetched', { patientId, count: prescriptions.length });

        return NextResponse.json({
            success: true,
            data: prescriptions,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        logger.error('Error fetching patient prescriptions:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const GET = withAuth(handleGet);
