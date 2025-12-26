import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import RoomType from '@/models/RoomType';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

// GET - Fetch single room type by ID
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const startTime = Date.now();
    const { id } = await params;
    const path = `/api/room-types/${id}`;

    try {
        logger.api.request('GET', path);

        await connectDB();
        const roomType = await RoomType.findById(id).lean();

        if (!roomType) {
            return NextResponse.json(
                { error: 'Room type not found' },
                { status: 404 }
            );
        }

        logger.api.response('GET', path, 200, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            data: roomType,
        });
    } catch (error) {
        logger.api.error('GET', path, error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PUT - Update room type
async function handlePut(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    const startTime = Date.now();
    const { id } = await context.params;
    const path = `/api/room-types/${id}`;

    try {
        logger.api.request('PUT', path, { userId: user.userId });

        if (user.role !== UserRole.SUPER_ADMIN && user.role !== UserRole.ADMIN) {
            return NextResponse.json(
                { error: 'Unauthorized. Only Admin can update room types.' },
                { status: 403 }
            );
        }

        const body = await request.json();

        await connectDB();

        const roomType = await RoomType.findByIdAndUpdate(
            id,
            { $set: body },
            { new: true, runValidators: true }
        );

        if (!roomType) {
            return NextResponse.json(
                { error: 'Room type not found' },
                { status: 404 }
            );
        }

        logger.api.response('PUT', path, 200, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            message: 'Room type updated successfully',
            data: roomType,
        });
    } catch (error) {
        logger.api.error('PUT', path, error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE - Delete room type
async function handleDelete(
    _request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    const startTime = Date.now();
    const { id } = await context.params;
    const path = `/api/room-types/${id}`;

    try {
        logger.api.request('DELETE', path, { userId: user.userId });

        if (user.role !== UserRole.SUPER_ADMIN && user.role !== UserRole.ADMIN) {
            return NextResponse.json(
                { error: 'Unauthorized. Only Admin can delete room types.' },
                { status: 403 }
            );
        }

        await connectDB();

        const roomType = await RoomType.findByIdAndDelete(id);

        if (!roomType) {
            return NextResponse.json(
                { error: 'Room type not found' },
                { status: 404 }
            );
        }

        logger.api.response('DELETE', path, 200, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            message: 'Room type deleted successfully',
        });
    } catch (error) {
        logger.api.error('DELETE', path, error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const PUT = withAuth(handlePut);
export const DELETE = withAuth(handleDelete);
