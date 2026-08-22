import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST, DELETE } from '@/app/api/students/route';
import Student from '@/models/Student';
import Company from '@/models/Company'; // needed for .populate('offers.company')
import { connectDB, closeDB, clearDB } from '../../../setup/db';
import { mockAdminSession, mockStudentSession, mockNoSession } from '../../../setup/mocks';

describe('/api/students API Route', () => {
    beforeAll(async () => {
        await connectDB();
        // Force model registration - ensure Company schema is known to mongoose
        // (it's used by Student.populate('offers.company'))
        void Company.modelName;
    });

    afterAll(async () => {
        await closeDB();
    });

    beforeEach(async () => {
        await clearDB();
        vi.clearAllMocks();
    });

    const createRequest = (method: string, url: string, body?: any) => {
        return new NextRequest(url, {
            method,
            body: body ? JSON.stringify(body) : undefined,
        });
    };

    describe('GET /api/students', () => {
        beforeEach(async () => {
            // Seed some test data
            await Student.create([
                { rollNumber: 'S2023001', name: 'Alice', email: 'alice@iiits.in', branch: 'CSE', passingOutYear: 2027, password: 'pw' },
                { rollNumber: 'S2022002', name: 'Bob', email: 'bob@iiits.in', branch: 'ECE', passingOutYear: 2026, password: 'pw' },
                { rollNumber: 'S2022003', name: 'Charlie', email: 'charlie@iiits.in', branch: 'CSE', passingOutYear: 2026, password: 'pw' },
            ]);
        });

        it('should return paginated students', async () => {
            mockAdminSession();
            
            const req = createRequest('GET', 'http://localhost:3000/api/students');
            const res = await GET(req);
            const data = await res.json();

            expect(res.status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.data).toHaveLength(3);
            expect(data.pagination.total).toBe(3);
        });

        it('should filter by branch', async () => {
            mockAdminSession();
            
            const req = createRequest('GET', 'http://localhost:3000/api/students?branches=CSE');
            const res = await GET(req);
            const data = await res.json();

            expect(data.data).toHaveLength(2);
            expect(data.data.every((s: any) => s.branch === 'CSE')).toBe(true);
        });

        it('should filter by batch', async () => {
            mockAdminSession();
            
            const req = createRequest('GET', 'http://localhost:3000/api/students?batch=2026');
            const res = await GET(req);
            const data = await res.json();

            expect(data.data).toHaveLength(2);
        });

        it('should filter by search text', async () => {
            mockAdminSession();
            
            const req = createRequest('GET', 'http://localhost:3000/api/students?search=Bob');
            const res = await GET(req);
            const data = await res.json();

            expect(data.data).toHaveLength(1);
            expect(data.data[0].name).toBe('Bob');
        });

        it('should return distinct batches', async () => {
            mockAdminSession();
            
            const req = createRequest('GET', 'http://localhost:3000/api/students?batches=true');
            const res = await GET(req);
            const data = await res.json();

            expect(data.success).toBe(true);
            expect(data.data).toEqual([2027, 2026]); // sorted descending
        });

        it('should return 401 if not authenticated', async () => {
            mockNoSession();
            
            const req = createRequest('GET', 'http://localhost:3000/api/students');
            const res = await GET(req);
            
            expect(res.status).toBe(401);
        });
    });

    describe('POST /api/students', () => {
        it('should create a student if user is admin', async () => {
            mockAdminSession();
            
            const req = createRequest('POST', 'http://localhost:3000/api/students', {
                rollNumber: 'S2022005',
                name: 'New Student',
                email: 'new@iiits.in',
                branch: 'CSE',
                passingOutYear: 2026
            });
            
            const res = await POST(req);
            const data = await res.json();

            expect(res.status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.data.rollNumber).toBe('S2022005');
        });

        it('should reject invalid roll number format', async () => {
            mockAdminSession();
            
            const req = createRequest('POST', 'http://localhost:3000/api/students', {
                rollNumber: 'INVALID_ROLL', // Must start with S
                name: 'New Student',
                email: 'new@iiits.in',
            });
            
            const res = await POST(req);
            const data = await res.json();

            expect(res.status).toBe(500); // Mongoose validation error wrapped in 500 by this endpoint
            expect(data.success).toBe(false);
            expect(data.message).toContain('Validation failed');
        });

        it('should return 401 if not authorized', async () => {
            mockStudentSession(); // Student cannot create another student
            
            const req = createRequest('POST', 'http://localhost:3000/api/students', {
                rollNumber: 'S2022005',
                name: 'New Student',
                email: 'new@iiits.in',
            });
            
            const res = await POST(req);
            
            expect(res.status).toBe(403); // requireAdmin returns 403 for student
        });
    });

    describe('DELETE /api/students', () => {
        beforeEach(async () => {
            await Student.create({ 
                rollNumber: 'S2022099', 
                name: 'To Delete', 
                email: 'delete@iiits.in', 
                password: 'pw' 
            });
        });

        it('should delete a student if user is admin', async () => {
            mockAdminSession();
            
            const req = createRequest('DELETE', 'http://localhost:3000/api/students?rollNumber=S2022099&email=delete@iiits.in');
            const res = await DELETE(req);
            const data = await res.json();

            expect(res.status).toBe(200);
            expect(data.success).toBe(true);

            // Verify deletion
            const student = await Student.findOne({ rollNumber: 'S2022099' });
            expect(student).toBeNull();
        });

        it('should return 400 if params are missing', async () => {
            mockAdminSession();
            
            const req = createRequest('DELETE', 'http://localhost:3000/api/students?rollNumber=S2022099'); // missing email
            const res = await DELETE(req);
            
            expect(res.status).toBe(400);
        });

        it('should return 404 if student not found', async () => {
            mockAdminSession();
            
            const req = createRequest('DELETE', 'http://localhost:3000/api/students?rollNumber=S2022000&email=notfound@iiits.in');
            const res = await DELETE(req);
            
            expect(res.status).toBe(404);
        });

        it('should return 403 if user is not admin', async () => {
            mockStudentSession();
            
            const req = createRequest('DELETE', 'http://localhost:3000/api/students?rollNumber=S2022099&email=delete@iiits.in');
            const res = await DELETE(req);
            
            expect(res.status).toBe(403);
        });
    });
});
