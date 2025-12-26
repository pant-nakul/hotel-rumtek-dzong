import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Settings from '@/models/Settings';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import logger from '@/lib/logger';
import { UserRole } from '@/models/User';

async function handleGet(
    request: NextRequest,
    _context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    const startTime = Date.now();
    const path = '/api/settings';

    try {
        logger.api.request('GET', path, { userId: user.userId });

        await connectDB();

        const settings = await Settings.findOne().lean();

        logger.api.response('GET', path, 200, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            data: settings || {},
        });
    } catch (error) {
        logger.api.error('GET', path, error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

async function handlePost(
    request: NextRequest,
    _context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    const startTime = Date.now();
    const path = '/api/settings';

    try {
        logger.api.request('POST', path, { userId: user.userId });

        // Only Admin can update settings
        if (user.role !== UserRole.ADMIN) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { gstin, gstRate } = body;

        await connectDB();

        // Update or Create the single settings document
        // We use findOneAndUpdate with upsert to ensure singleton-like behavior
        const settings = await Settings.findOneAndUpdate(
            {},
            {
                gstin,
                gstRate: gstRate ? Number(gstRate) : undefined,
                lastModifiedBy: user.userId
            },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );

        logger.api.response('POST', path, 200, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            data: settings,
        });

    } catch (error) {
        logger.api.error('POST', path, error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const GET = withAuth(handleGet);
export const POST = withAuth(handlePost);
