import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/admins/route';
import Admin from '@/models/Admin';
import { connectDB, closeDB, clearDB } from '../../../setup/db';
import { mockAdminSession, mockStudentSession, mockNoSession } from '../../../setup/mocks';

describe('/api/admins API Route', () => {
    beforeAll(async () => {
        await connectDB();
    });

    afterAll(async () => {
        await closeDB();
    });

    beforeEach(async () => {
        await clearDB();
        vi.clearAllMocks();
    });

    const createRequest = (body?: any) => {
        return new NextRequest('http://localhost:3000/api/admins', {
            method: body ? 'POST' : 'GET',
            body: body ? JSON.stringify(body) : undefined,
        });
    };

    describe('GET /api/admins', () => {
        it('should return a list of admins for authorized admin user', async () => {
            mockAdminSession();
            
            await Admin.create({ username: 'admin1', email: 'admin1@iiits.in', password: 'password123' });
            await Admin.create({ username: 'admin2', email: 'admin2@iiits.in', password: 'password123' });

            const req = createRequest();
            const res = await GET();
            const data = await res.json();

            expect(res.status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.data).toHaveLength(2);
            // Ensure password is not returned
            expect(data.data[0].password).toBeUndefined();
        });

        it('should return 401 for unauthenticated request', async () => {
            mockNoSession();
            
            const req = createRequest();
            const res = await GET();
            
            expect(res.status).toBe(401);
        });

        it('should return 401 for student session', async () => {
            mockStudentSession();
            
            const req = createRequest();
            const res = await GET();
            
            expect(res.status).toBe(401);
        });
    });

    describe('POST /api/admins', () => {
        it('should create a new admin successfully', async () => {
            mockAdminSession();
            
            const req = createRequest({
                username: 'newadmin',
                email: 'newadmin@iiits.in',
                password: 'password123'
            });
            
            const res = await POST(req);
            const data = await res.json();

            expect(res.status).toBe(201);
            expect(data.success).toBe(true);
            expect(data.data.username).toBe('newadmin');
            expect(data.data.password).toBeUndefined();

            // Verify it was actually saved
            const dbAdmin = await Admin.findOne({ username: 'newadmin' });
            expect(dbAdmin).not.toBeNull();
        });

        it('should return 400 if required fields are missing', async () => {
            mockAdminSession();
            
            const req = createRequest({
                username: 'newadmin',
                // missing email and password
            });
            
            const res = await POST(req);
            const data = await res.json();

            expect(res.status).toBe(400);
            expect(data.success).toBe(false);
        });

        it('should return 409 if admin already exists', async () => {
            mockAdminSession();
            
            await Admin.create({ username: 'existingadmin', email: 'existing@iiits.in', password: 'password123' });
            
            const req = createRequest({
                username: 'existingadmin',
                email: 'different@iiits.in',
                password: 'password123'
            });
            
            const res = await POST(req);
            const data = await res.json();

            expect(res.status).toBe(409);
            expect(data.success).toBe(false);
        });

        it('should return 401 if not authorized', async () => {
            mockStudentSession(); // Student trying to create an admin
            
            const req = createRequest({
                username: 'newadmin',
                email: 'newadmin@iiits.in',
                password: 'password123'
            });
            
            const res = await POST(req);
            
            expect(res.status).toBe(401);
        });
    });
});
