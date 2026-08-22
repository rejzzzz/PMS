import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/companies/route';
import Company from '@/models/Company';
import { connectDB, closeDB, clearDB } from '../../../setup/db';
import { mockAdminSession, mockStudentSession, mockNoSession } from '../../../setup/mocks';

describe('/api/companies API Route', () => {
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

    const createRequest = (method: string, body?: any) => {
        return new NextRequest('http://localhost:3000/api/companies', {
            method,
            body: body ? JSON.stringify(body) : undefined,
        });
    };

    describe('GET /api/companies', () => {
        it('should return a list of companies for authenticated user', async () => {
            mockStudentSession(); // Any auth user can view companies
            
            await Company.create({ name: 'Google', industry: 'Tech' });
            await Company.create({ name: 'Microsoft', industry: 'Tech' });

            const req = createRequest('GET');
            const res = await GET();
            const data = await res.json();

            expect(res.status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.data).toHaveLength(2);
        });

        it('should return 401 for unauthenticated request', async () => {
            mockNoSession();
            
            const req = createRequest('GET');
            const res = await GET();
            
            expect(res.status).toBe(401);
        });
    });

    describe('POST /api/companies', () => {
        it('should create a new company successfully if user is admin', async () => {
            mockAdminSession();
            
            const req = createRequest('POST', {
                name: 'Apple',
                industry: 'Tech',
                website: 'https://apple.com'
            });
            
            const res = await POST(req);
            const data = await res.json();

            expect(res.status).toBe(201);
            expect(data.success).toBe(true);
            expect(data.data.name).toBe('Apple');

            const dbCompany = await Company.findOne({ name: 'Apple' });
            expect(dbCompany).not.toBeNull();
        });

        it('should return 401 if not authorized', async () => {
            mockStudentSession(); // Student cannot create a company
            
            const req = createRequest('POST', {
                name: 'Apple',
                industry: 'Tech'
            });
            
            const res = await POST(req);
            
            expect(res.status).toBe(403); // requireAdmin gives 403 for student
        });

        it('should return 401 for unauthenticated request', async () => {
            mockNoSession();
            
            const req = createRequest('POST', {
                name: 'Apple',
                industry: 'Tech'
            });
            
            const res = await POST(req);
            
            expect(res.status).toBe(401);
        });
    });
});
