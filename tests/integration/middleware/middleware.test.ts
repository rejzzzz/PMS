import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { middleware } from '@/middleware';
import * as jwt from 'next-auth/jwt';

// Mock the jwt getToken function
vi.mock('next-auth/jwt', () => ({
    getToken: vi.fn(),
}));

describe('Middleware', () => {
    const mockGetToken = jwt.getToken as any;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    const createRequest = (path: string) => {
        return new NextRequest(`http://localhost:3000${path}`);
    };

    it('should allow public access to root', async () => {
        const req = createRequest('/');
        const res = await middleware(req);
        
        expect(res).toBeDefined(); // Next response allows it to pass through
        expect(res?.status).not.toBe(307); // No redirect
        expect(res?.status).not.toBe(401);
    });

    it('should allow public access to auth API routes', async () => {
        const req = createRequest('/api/auth/session');
        const res = await middleware(req);
        
        expect(res).toBeDefined();
        expect(res?.status).not.toBe(307);
        expect(res?.status).not.toBe(401);
    });

    describe('Unauthenticated Users', () => {
        beforeEach(() => {
            mockGetToken.mockResolvedValue(null);
        });

        it('should redirect unauthenticated users to /login for protected pages', async () => {
            const req = createRequest('/admin/dashboard');
            const res = await middleware(req);
            
            expect(res?.status).toBe(307);
            expect(res?.headers.get('location')).toBe('http://localhost:3000/login');
        });

        it('should return 401 for unauthenticated API requests', async () => {
            const req = createRequest('/api/students');
            const res = await middleware(req);
            
            expect(res?.status).toBe(401);
            
            // Check JSON body
            const body = await res?.json();
            expect(body.message).toBe('Authentication required');
        });

        it('should allow unauthenticated users to view /login', async () => {
            const req = createRequest('/login');
            const res = await middleware(req);
            
            expect(res?.status).not.toBe(307);
        });
    });

    describe('Authenticated Admins', () => {
        beforeEach(() => {
            mockGetToken.mockResolvedValue({ role: 'admin' });
        });

        it('should redirect admin away from /login to /admin', async () => {
            const req = createRequest('/login');
            const res = await middleware(req);
            
            expect(res?.status).toBe(307);
            expect(res?.headers.get('location')).toBe('http://localhost:3000/admin');
        });

        it('should allow admin to access /admin routes', async () => {
            const req = createRequest('/admin/dashboard');
            const res = await middleware(req);
            
            expect(res?.status).not.toBe(307);
            expect(res?.status).not.toBe(403);
        });
    });

    describe('Authenticated Students', () => {
        beforeEach(() => {
            mockGetToken.mockResolvedValue({ role: 'student' });
        });

        it('should redirect student away from /login to /student', async () => {
            const req = createRequest('/login');
            const res = await middleware(req);
            
            expect(res?.status).toBe(307);
            expect(res?.headers.get('location')).toBe('http://localhost:3000/student');
        });

        it('should redirect student away from /admin pages to /login', async () => {
            const req = createRequest('/admin/dashboard');
            const res = await middleware(req);
            
            expect(res?.status).toBe(307);
            expect(res?.headers.get('location')).toBe('http://localhost:3000/login');
        });

        it('should allow student to access non-admin API routes', async () => {
            const req = createRequest('/api/students');
            const res = await middleware(req);
            
            // Middleware doesn't block /api/students for students — the route handler does RBAC
            expect(res?.status).not.toBe(403);
        });
    });
});
