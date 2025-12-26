import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken, JWTPayload } from '@/lib/jwt';
import { UserRole } from '@/models/User';
import logger from '@/lib/logger';

export interface AuthenticatedRequest {
    user: JWTPayload;
}

type RouteHandler = (
    request: NextRequest,
    context: { params: Promise<Record<string, string>> }
) => Promise<NextResponse>;

type AuthenticatedHandler = (
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    auth: AuthenticatedRequest
) => Promise<NextResponse>;

/**
 * Extract token from request - checks Authorization header first (mobile),
 * then falls back to cookies (web)
 */
async function getTokenFromRequest(request: NextRequest): Promise<string | null> {
    // 1. Check Authorization header first (mobile apps)
    const authHeader = request.headers.get('Authorization');
    if (authHeader?.startsWith('Bearer ')) {
        return authHeader.substring(7);
    }

    // 2. Fall back to cookie (web apps)
    const cookieStore = await cookies();
    return cookieStore.get('auth_token')?.value ?? null;
}

/**
 * Middleware wrapper that enforces authentication
 */
export function withAuth(handler: AuthenticatedHandler, allowedRoles?: UserRole[]): RouteHandler {
    return async (request: NextRequest, context: { params: Promise<Record<string, string>> }) => {
        const path = request.nextUrl.pathname;
        const method = request.method;

        try {
            const token = await getTokenFromRequest(request);

            if (!token) {
                logger.warn('Unauthorized access attempt - no token', { path, method });
                return NextResponse.json(
                    { error: 'Unauthorized - Please login' },
                    { status: 401 }
                );
            }

            const payload = verifyToken(token);

            if (!payload) {
                logger.warn('Unauthorized access attempt - invalid token', { path, method });
                return NextResponse.json(
                    { error: 'Unauthorized - Invalid session' },
                    { status: 401 }
                );
            }

            // Check role-based access
            if (allowedRoles && !allowedRoles.includes(payload.role)) {
                logger.warn('Forbidden access attempt', {
                    path,
                    method,
                    userId: payload.userId,
                    userRole: payload.role,
                    requiredRoles: allowedRoles
                });
                return NextResponse.json(
                    { error: 'Forbidden - Insufficient permissions' },
                    { status: 403 }
                );
            }

            logger.debug('Authenticated request', { path, method, userId: payload.userId, role: payload.role });

            return handler(request, context, { user: payload });
        } catch (error) {
            logger.api.error(method, path, error);
            return NextResponse.json(
                { error: 'Internal server error' },
                { status: 500 }
            );
        }
    };
}

/**
 * Admin-only middleware
 */
export function withAdminAuth(handler: AuthenticatedHandler): RouteHandler {
    return withAuth(handler, [UserRole.SUPER_ADMIN, UserRole.ADMIN]);
}

/**
 * Admin or Front Desk middleware
 */
export function withStaffAuth(handler: AuthenticatedHandler): RouteHandler {
    return withAuth(handler, [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.FRONT_DESK]);
}
