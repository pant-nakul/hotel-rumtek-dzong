import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import DentalChart, {
    FDI_TOOTH_NUMBERS,
    ToothConditionType,
    ConditionStatus,
    Severity,
    ToothStatus,
    IToothCondition,
} from '@/models/DentalChart';
import User, { UserRole } from '@/models/User';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import logger from '@/lib/logger';
import mongoose from 'mongoose';

/**
 * POST /api/patients/[id]/dental-chart/tooth/[toothNum]/condition
 * Add a condition to a specific tooth - Admin/Staff only
 */
async function handlePost(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    try {
        await connectDB();
        const params = await context.params;
        const patientId = params.id;
        const toothNum = params.toothNum;

        // Only Admin/Staff can add conditions
        if (user.role === UserRole.USER) {
            return NextResponse.json(
                { error: 'Unauthorized to add conditions' },
                { status: 403 }
            );
        }

        // Validate tooth number
        if (!FDI_TOOTH_NUMBERS.includes(toothNum)) {
            return NextResponse.json(
                { error: 'Invalid tooth number' },
                { status: 400 }
            );
        }

        // Validate patient exists
        const patient = await User.findById(patientId);
        if (!patient) {
            return NextResponse.json(
                { error: 'Patient not found' },
                { status: 404 }
            );
        }

        const body = await request.json();
        const {
            type,
            surfaces = [],
            severity = Severity.MILD,
            status = ConditionStatus.EXISTING,
            relatedTreatmentId,
            relatedAppointmentId,
            notes,
        } = body;

        // Validate condition type
        if (!type || !Object.values(ToothConditionType).includes(type)) {
            return NextResponse.json(
                { error: 'Invalid or missing condition type' },
                { status: 400 }
            );
        }

        // Validate surfaces
        const validSurfaces = ['M', 'D', 'O', 'B', 'L', 'I'];
        if (surfaces.length > 0 && !surfaces.every((s: string) => validSurfaces.includes(s))) {
            return NextResponse.json(
                { error: 'Invalid surface(s)' },
                { status: 400 }
            );
        }

        // Validate severity
        if (!Object.values(Severity).includes(severity)) {
            return NextResponse.json(
                { error: 'Invalid severity' },
                { status: 400 }
            );
        }

        // Validate status
        if (!Object.values(ConditionStatus).includes(status)) {
            return NextResponse.json(
                { error: 'Invalid condition status' },
                { status: 400 }
            );
        }

        // Find or create chart
        let dentalChart = await DentalChart.findOne({ patientId });

        if (!dentalChart) {
            // Initialize a new chart
            const teeth = FDI_TOOTH_NUMBERS.map((num) => ({
                toothNumber: num,
                status: ToothStatus.PRESENT,
                conditions: [],
            }));

            dentalChart = new DentalChart({
                patientId,
                teeth,
                lastUpdatedBy: user.userId,
            });
        }

        // Find the tooth
        const toothIndex = dentalChart.teeth.findIndex(
            (t) => t.toothNumber === toothNum
        );

        if (toothIndex === -1) {
            return NextResponse.json(
                { error: 'Tooth not found in chart' },
                { status: 404 }
            );
        }

        // Create the new condition
        const newCondition: IToothCondition = {
            _id: new mongoose.Types.ObjectId(),
            type,
            surfaces,
            severity,
            status,
            addedBy: new mongoose.Types.ObjectId(user.userId),
            addedAt: new Date(),
            notes: notes?.trim(),
        };

        if (relatedTreatmentId) {
            newCondition.relatedTreatmentId = new mongoose.Types.ObjectId(relatedTreatmentId);
        }
        if (relatedAppointmentId) {
            newCondition.relatedAppointmentId = new mongoose.Types.ObjectId(relatedAppointmentId);
        }

        // Add the condition to the tooth
        dentalChart.teeth[toothIndex].conditions.push(newCondition);
        dentalChart.lastUpdatedBy = new mongoose.Types.ObjectId(user.userId);
        await dentalChart.save();

        logger.info(
            `Condition ${type} added to tooth ${toothNum} for patient ${patientId} by ${user.mobileNumber}`
        );

        return NextResponse.json(
            {
                success: true,
                data: {
                    condition: newCondition,
                    tooth: dentalChart.teeth[toothIndex],
                },
            },
            { status: 201 }
        );
    } catch (error) {
        logger.error('Error adding tooth condition:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const POST = withAuth(handlePost);
