import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/drive/route';
import Drive from '@/models/Drive';
import Company from '@/models/Company';
import { connectDB, closeDB, clearDB } from '../../../setup/db';
import { mockAdminSession, mockStudentSession, mockNoSession } from '../../../setup/mocks';

describe('/api/drive API Route', () => {
    let companyId: any;

    beforeAll(async () => {
        await connectDB();
    });

    afterAll(async () => {
        await closeDB();
    });

    beforeEach(async () => {
        await clearDB();
        vi.clearAllMocks();
        
        // Setup a company
        const company = await Company.create({ name: 'Google', industry: 'Tech' });
        companyId = company._id;
    });

    const createRequest = (method: string, body?: any) => {
        return new NextRequest('http://localhost:3000/api/drive', {
            method,
            body: body ? JSON.stringify(body) : undefined,
        });
    };

    describe('GET /api/drive', () => {
        it('should return a list of drives for authenticated user', async () => {
            mockStudentSession();
            
            await Drive.create({ 
                company: companyId, 
                jobTitle: 'Software Engineer',
                batches: [2026]
            });

            const req = createRequest('GET');
            const res = await GET(req);
            const data = await res.json();

            expect(res.status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.data).toHaveLength(1);
        });

        it('should return 401 for unauthenticated request', async () => {
            mockNoSession();
            
            const req = createRequest('GET');
            const res = await GET(req);
            
            expect(res.status).toBe(401);
        });
    });

    describe('POST /api/drive', () => {
        it('should create a new drive successfully if user is admin', async () => {
            mockAdminSession();
            
            const req = createRequest('POST', {
                companyId: companyId.toString(),
                jobTitle: 'Data Scientist',
                batches: [2025, 2026]
            });
            
            const res = await POST(req);
            const data = await res.json();

            expect(res.status).toBe(201);
            expect(data.success).toBe(true);
            expect(data.data.jobTitle).toBe('Data Scientist');

            const dbDrive = await Drive.findOne({ jobTitle: 'Data Scientist' });
            expect(dbDrive).not.toBeNull();
        });

        it('should return 401 if not authorized', async () => {
            mockStudentSession(); // Student cannot create a drive
            
            const req = createRequest('POST', {
                companyId: companyId.toString(),
                jobTitle: 'Data Scientist',
                batches: [2025]
            });
            
            const res = await POST(req);
            
            expect(res.status).toBe(403);
        });

        it('should return 401 for unauthenticated request', async () => {
            mockNoSession();
            
            const req = createRequest('POST', {
                companyId: companyId.toString(),
                jobTitle: 'Data Scientist',
                batches: [2025]
            });
            
            const res = await POST(req);
            
            expect(res.status).toBe(401);
        });
    });
});
