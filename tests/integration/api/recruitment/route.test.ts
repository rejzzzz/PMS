import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/recruitment/route';
import RecruitmentProcess from '@/models/RecruitmentProcess';
import Drive from '@/models/Drive';
import Company from '@/models/Company';
import { connectDB, closeDB, clearDB } from '../../../setup/db';
import { mockAdminSession, mockStudentSession, mockNoSession } from '../../../setup/mocks';

describe('/api/recruitment API Route', () => {
    let driveId: any;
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
        
        // Setup a company and drive
        const company = await Company.create({ name: 'Google', industry: 'Tech' });
        companyId = company._id;
        
        const drive = await Drive.create({ 
            company: companyId, 
            jobTitle: 'Software Engineer',
            batches: [2026]
        });
        driveId = drive._id;
    });

    const createRequest = (method: string, body?: any) => {
        return new NextRequest('http://localhost:3000/api/recruitment', {
            method,
            body: body ? JSON.stringify(body) : undefined,
        });
    };

    describe('GET /api/recruitment', () => {
        it('should return a list of recruitment processes for authenticated user', async () => {
            mockStudentSession();
            
            await RecruitmentProcess.create({ 
                drive: driveId, 
                company: companyId,
                jobTitle: 'Software Engineer'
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

    describe('POST /api/recruitment', () => {
        it('should create a new recruitment process successfully if user is admin', async () => {
            mockAdminSession();
            
            const req = createRequest('POST', {
                driveId: driveId.toString(),
            });
            
            const res = await POST(req);
            const data = await res.json();

            expect(res.status).toBe(201);
            expect(data.success).toBe(true);
            expect(data.data.drive).toBeDefined();

            const dbProcess = await RecruitmentProcess.findOne({ drive: driveId });
            expect(dbProcess).not.toBeNull();
        });

        it('should return 401 if not authorized', async () => {
            mockStudentSession(); // Student cannot create
            
            const req = createRequest('POST', {
                driveId: driveId.toString(),
            });
            
            const res = await POST(req);
            
            expect(res.status).toBe(403);
        });

        it('should return 401 for unauthenticated request', async () => {
            mockNoSession();
            
            const req = createRequest('POST', {
                driveId: driveId.toString(),
            });
            
            const res = await POST(req);
            
            expect(res.status).toBe(401);
        });
    });
});
