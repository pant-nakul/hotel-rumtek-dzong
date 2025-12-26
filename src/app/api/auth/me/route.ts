import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/jwt';
import logger from '@/lib/logger';

export async function GET(request: NextRequest) {
    const path = '/api/auth/me';

    try {
        logger.api.request('GET', path);

        // Check Authorization header first (mobile apps)
        const authHeader = request.headers.get('Authorization');
        let token: string | undefined;

        if (authHeader?.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        } else {
            // Fall back to cookie (web apps)
            const cookieStore = await cookies();
            token = cookieStore.get('auth_token')?.value;
        }

        if (!token) {
            logger.debug('No auth token found');
            return NextResponse.json(
                { authenticated: false, user: null },
                { status: 200 }
            );
        }

        const payload = verifyToken(token);

        if (!payload) {
            logger.warn('Invalid auth token');
            return NextResponse.json(
                { authenticated: false, user: null },
                { status: 200 }
            );
        }

        logger.debug('User session verified', { userId: payload.userId });

        return NextResponse.json({
            authenticated: true,
            user: {
                id: payload.userId,
                name: payload.name,
                mobileNumber: payload.mobileNumber,
                countryCode: '+91', // Default country code
                role: payload.role,
            },
        });
    } catch (error) {
        logger.api.error('GET', path, error);
        return NextResponse.json(
            { authenticated: false, user: null },
            { status: 200 }
        );
    }
}
