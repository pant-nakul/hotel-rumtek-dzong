import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import TreatmentPlan, { TreatmentPlanStatus, generatePlanNumber } from '@/models/TreatmentPlan';
import { withAuth, withStaffAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

/**
 * GET /api/treatment-plans
 * List treatment plans with pagination, search, and filters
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
        const startDate = searchParams.get('startDate') || '';
        const endDate = searchParams.get('endDate') || '';

        // Build query
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const query: any = {};

        // If user is a patient, only show their treatment plans (excluding drafts)
        if (user.role === UserRole.USER) {
            query.patientId = user.userId;
            query.status = { $ne: 'draft' }; // Patients shouldn't see draft plans
        } else if (patientId) {
            query.patientId = patientId;
        }

        if (status && status !== 'all') {
            query.status = status;
        }

        if (startDate) {
            query.createdAt = { ...query.createdAt, $gte: new Date(startDate) };
        }

        if (endDate) {
            const endDateObj = new Date(endDate);
            endDateObj.setHours(23, 59, 59, 999);
            query.createdAt = { ...query.createdAt, $lte: endDateObj };
        }

        // Search in plan number, patient name, or plan name
        if (search) {
            query.$or = [
                { planNumber: { $regex: search, $options: 'i' } },
                { name: { $regex: search, $options: 'i' } },
            ];
        }

        // Execute query
        const [plans, total] = await Promise.all([
            TreatmentPlan.find(query)
                .populate('patientId', 'name mobileNumber email')
                .populate('dentistId', 'name')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            TreatmentPlan.countDocuments(query),
        ]);

        logger.info('Treatment plans fetched', { count: plans.length, page, limit });

        return NextResponse.json({
            success: true,
            data: plans,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        logger.error('Error fetching treatment plans:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/treatment-plans
 * Create a new treatment plan (Admin/Staff only)
 */
async function handlePost(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();

        const body = await request.json();
        const {
            patientId,
            name,
            description,
            phases,
            notes,
            validUntil,
            status = TreatmentPlanStatus.DRAFT,
        } = body;

        // Validation
        if (!patientId) {
            return NextResponse.json(
                { error: 'Patient is required' },
                { status: 400 }
            );
        }

        if (!name || !name.trim()) {
            return NextResponse.json(
                { error: 'Plan name is required' },
                { status: 400 }
            );
        }

        if (!phases || !Array.isArray(phases) || phases.length === 0) {
            return NextResponse.json(
                { error: 'At least one phase is required' },
                { status: 400 }
            );
        }

        // Validate each phase
        for (let i = 0; i < phases.length; i++) {
            const phase = phases[i];
            if (!phase.name || !phase.name.trim()) {
                return NextResponse.json(
                    { error: `Phase ${i + 1}: Name is required` },
                    { status: 400 }
                );
            }
            if (!phase.treatments || !Array.isArray(phase.treatments) || phase.treatments.length === 0) {
                return NextResponse.json(
                    { error: `Phase ${i + 1}: At least one treatment is required` },
                    { status: 400 }
                );
            }

            // Validate treatments
            for (let j = 0; j < phase.treatments.length; j++) {
                const treatment = phase.treatments[j];
                if (!treatment.treatmentTypeId) {
                    return NextResponse.json(
                        { error: `Phase ${i + 1}, Treatment ${j + 1}: Treatment type is required` },
                        { status: 400 }
                    );
                }
                if (!treatment.treatmentName) {
                    return NextResponse.json(
                        { error: `Phase ${i + 1}, Treatment ${j + 1}: Treatment name is required` },
                        { status: 400 }
                    );
                }
            }
        }

        if (!validUntil) {
            return NextResponse.json(
                { error: 'Valid until date is required' },
                { status: 400 }
            );
        }

        // Generate plan number
        const planNumber = await generatePlanNumber();

        // Prepare phases with order
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const preparedPhases = phases.map((phase: any, index: number) => ({
            ...phase,
            order: index + 1,
        }));

        // Create treatment plan using new + save to avoid type issues with create()
        const treatmentPlan = new TreatmentPlan({
            planNumber,
            patientId,
            dentistId: user.userId,
            name: name.trim(),
            description: description?.trim(),
            status,
            phases: preparedPhases,
            notes: notes?.trim(),
            validUntil: new Date(validUntil),
        });
        await treatmentPlan.save();

        // Populate for response
        await treatmentPlan.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'dentistId', select: 'name' },
        ]);

        logger.info(`Treatment plan created: ${treatmentPlan.planNumber} by ${user.mobileNumber}`);

        return NextResponse.json(
            {
                success: true,
                data: treatmentPlan,
            },
            { status: 201 }
        );
    } catch (error) {
        logger.error('Error creating treatment plan:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET is available for all authenticated users (patients see only their own)
export const GET = withAuth(handleGet);
// POST is only for Admin and Front Desk
export const POST = withStaffAuth(handlePost);
