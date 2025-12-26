import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import RoomType from '@/models/RoomType';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

const path = '/api/room-types';

// GET - Fetch all room types (public access)
export async function GET(request: NextRequest) {
    const startTime = Date.now();

    try {
        logger.api.request('GET', path);

        const { searchParams } = new URL(request.url);
        const activeOnly = searchParams.get('active') !== 'false';

        await connectDB();

        const query = activeOnly ? { isActive: true } : {};
        const roomTypes = await RoomType.find(query).sort({ displayOrder: 1 }).lean();

        logger.api.response('GET', path, 200, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            data: roomTypes,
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

// POST - Create a new room type (ADMIN only)
async function handlePost(
    request: NextRequest,
    _context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    const startTime = Date.now();

    try {
        logger.api.request('POST', path, { userId: user.userId });

        // Authorization check
        if (user.role !== UserRole.SUPER_ADMIN && user.role !== UserRole.ADMIN) {
            return NextResponse.json(
                { error: 'Unauthorized. Only Admin can create room types.' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { name, description, shortDescription, capacity, size, bedType, numberOfBeds, pricing, amenities, images, totalRooms } = body;

        if (!name || !pricing?.basePrice) {
            return NextResponse.json(
                { error: 'Name and base price are required' },
                { status: 400 }
            );
        }

        await connectDB();

        // Check for duplicate name
        const existing = await RoomType.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (existing) {
            return NextResponse.json(
                { error: 'A room type with this name already exists' },
                { status: 400 }
            );
        }

        const roomType = await RoomType.create({
            name,
            slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
            description,
            shortDescription,
            capacity,
            size,
            bedType,
            numberOfBeds,
            pricing,
            amenities,
            images,
            totalRooms,
            availableRooms: totalRooms,
        });

        logger.api.response('POST', path, 201, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            message: 'Room type created successfully',
            data: roomType,
        }, { status: 201 });
    } catch (error) {
        logger.api.error('POST', path, error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const POST = withAuth(handlePost);
