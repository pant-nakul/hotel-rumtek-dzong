import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import TreatmentRecord, { TreatmentRecordStatus, generateRecordNumber } from '@/models/TreatmentRecord';
import { withAuth, withStaffAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

/**
 * GET /api/treatment-records
 * List treatment records with pagination, search, and filters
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
        const treatmentTypeId = searchParams.get('treatmentTypeId') || '';
        const performedBy = searchParams.get('performedBy') || '';
        const startDate = searchParams.get('startDate') || '';
        const endDate = searchParams.get('endDate') || '';

        // Build query
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const query: any = {};

        // If user is a patient, only show their treatment records
        if (user.role === UserRole.USER) {
            query.patientId = user.userId;
        } else if (patientId) {
            query.patientId = patientId;
        }

        if (status && status !== 'all') {
            query.status = status;
        }

        if (treatmentTypeId) {
            query.treatmentTypeId = treatmentTypeId;
        }

        if (performedBy) {
            query.performedBy = performedBy;
        }

        if (startDate) {
            query.performedAt = { ...query.performedAt, $gte: new Date(startDate) };
        }

        if (endDate) {
            const endDateObj = new Date(endDate);
            endDateObj.setHours(23, 59, 59, 999);
            query.performedAt = { ...query.performedAt, $lte: endDateObj };
        }

        // Search in record number, treatment name, or diagnosis
        if (search) {
            query.$or = [
                { recordNumber: { $regex: search, $options: 'i' } },
                { treatmentName: { $regex: search, $options: 'i' } },
                { 'procedure.diagnosis': { $regex: search, $options: 'i' } },
                { 'procedure.chiefComplaint': { $regex: search, $options: 'i' } },
            ];
        }

        // Execute query
        const [records, total] = await Promise.all([
            TreatmentRecord.find(query)
                .populate('patientId', 'name mobileNumber email')
                .populate('performedBy', 'name')
                .populate('treatmentTypeId', 'name')
                .populate('appointmentId', 'appointmentDateTime treatmentType')
                .sort({ performedAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            TreatmentRecord.countDocuments(query),
        ]);

        logger.info('Treatment records fetched', { count: records.length, page, limit });

        return NextResponse.json({
            success: true,
            data: records,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        logger.error('Error fetching treatment records:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/treatment-records
 * Create a new treatment record (Admin/Staff only)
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
            appointmentId,
            treatmentPlanId,
            treatmentTypeId,
            treatmentName,
            toothNumbers,
            surfaces,
            procedure,
            prescriptions,
            fee,
            paymentId,
            followUpRequired,
            followUpDate,
            followUpNotes,
            status,
            performedAt,
        } = body;

        // Validation
        if (!patientId) {
            return NextResponse.json(
                { error: 'Patient is required' },
                { status: 400 }
            );
        }

        if (!treatmentName) {
            return NextResponse.json(
                { error: 'Treatment name is required' },
                { status: 400 }
            );
        }

        if (!procedure || !procedure.chiefComplaint || !procedure.diagnosis) {
            return NextResponse.json(
                { error: 'Procedure details (chief complaint and diagnosis) are required' },
                { status: 400 }
            );
        }

        // Generate record number
        const recordNumber = await generateRecordNumber();

        // Create treatment record
        const record = await TreatmentRecord.create({
            recordNumber,
            patientId,
            appointmentId,
            treatmentPlanId,
            treatmentTypeId,
            treatmentName,
            performedBy: user.userId,
            toothNumbers: toothNumbers || [],
            surfaces: surfaces || [],
            procedure: {
                chiefComplaint: procedure.chiefComplaint,
                diagnosis: procedure.diagnosis,
                procedureNotes: procedure.procedureNotes || '',
                materialsUsed: procedure.materialsUsed || [],
                complications: procedure.complications || '',
            },
            prescriptions: prescriptions || [],
            fee,
            paymentId,
            followUpRequired: followUpRequired || false,
            followUpDate: followUpDate ? new Date(followUpDate) : undefined,
            followUpNotes,
            status: status || TreatmentRecordStatus.COMPLETED,
            performedAt: performedAt ? new Date(performedAt) : new Date(),
        });

        // Populate for response
        await record.populate([
            { path: 'patientId', select: 'name mobileNumber email' },
            { path: 'performedBy', select: 'name' },
            { path: 'treatmentTypeId', select: 'name' },
        ]);

        logger.info(`Treatment record created: ${record.recordNumber} by ${user.mobileNumber}`);

        return NextResponse.json(
            {
                success: true,
                data: record,
            },
            { status: 201 }
        );
    } catch (error) {
        logger.error('Error creating treatment record:', error);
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
