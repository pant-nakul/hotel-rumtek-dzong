import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Clinic from '@/models/Clinic';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';
import { revalidatePath, revalidateTag } from 'next/cache';
import mongoose from 'mongoose';

const path = '/api/clinic';

// Valid sections that can be updated
const VALID_SECTIONS = ['clinic', 'doctor', 'navigation', 'social', 'hero', 'whyChooseUs', 'intro', 'clinicFeatures'];

// GET - Fetch clinic configuration (public access)
export async function GET() {
    const startTime = Date.now();

    try {
        logger.api.request('GET', path);

        await connectDB();
        const clinic = await Clinic.findOne().select('-auditLog').lean();

        if (!clinic) {
            return NextResponse.json(
                { error: 'Clinic configuration not found. Run /api/seed first.' },
                { status: 404 }
            );
        }

        logger.api.response('GET', path, 200, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            data: clinic,
        }, {
            headers: {
                'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
            }
        });
    } catch (error) {
        logger.api.error('GET', path, error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PATCH - Update a specific section (SUPER_ADMIN or ADMIN only)
async function handlePatch(
    request: NextRequest,
    _context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    const startTime = Date.now();

    try {
        logger.api.request('PATCH', path, { userId: user.userId });

        // Authorization check - only SUPER_ADMIN and ADMIN can modify
        if (user.role !== UserRole.SUPER_ADMIN && user.role !== UserRole.ADMIN) {
            return NextResponse.json(
                { error: 'Unauthorized. Only Super Admin and Admin can modify clinic data.' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { section, data } = body;

        // Validate section
        if (!section || !VALID_SECTIONS.includes(section)) {
            return NextResponse.json(
                { error: `Invalid section. Must be one of: ${VALID_SECTIONS.join(', ')}` },
                { status: 400 }
            );
        }

        if (!data) {
            return NextResponse.json(
                { error: 'Data is required for update' },
                { status: 400 }
            );
        }

        await connectDB();

        // Find existing clinic document
        let clinic = await Clinic.findOne();
        if (!clinic) {
            return NextResponse.json(
                { error: 'Clinic configuration not found. Run /api/seed first.' },
                { status: 404 }
            );
        }

        // Store old data for audit log
        const oldData = clinic.get(section);

        // Update the specific section
        clinic.set(section, data);

        // Add audit log entry
        clinic.auditLog.push({
            userId: new mongoose.Types.ObjectId(user.userId),
            userName: user.name || 'Unknown',
            action: 'UPDATE',
            section,
            timestamp: new Date(),
            changes: {
                before: oldData,
                after: data,
            },
        });

        // Keep audit log to last 100 entries
        if (clinic.auditLog.length > 100) {
            clinic.auditLog = clinic.auditLog.slice(-100);
        }

        await clinic.save();

        // Trigger on-demand revalidation
        try {
            // Revalidate the fetch cache (critical for server-side data fetching)
            revalidateTag('clinic-data', 'max');
            // Revalidate page caches
            revalidatePath('/api/clinic');
            revalidatePath('/'); // Revalidate homepage
            revalidatePath('/about');
            revalidatePath('/contact');
            revalidatePath('/clinic');
            revalidatePath('/services');
        } catch (revalidateError) {
            logger.warn('Revalidation warning', { error: String(revalidateError) });
        }

        logger.api.response('PATCH', path, 200, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            message: `${section} updated successfully`,
            data: clinic.get(section),
        });
    } catch (error) {
        logger.api.error('PATCH', path, error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const PATCH = withAuth(handlePatch);
