import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { POST } from '@/app/api/students/resolve-roll-numbers/route';
import { NextRequest } from 'next/server';
import { connectDB, closeDB, clearDB } from '../../../setup/db';
import Student from '@/models/Student';
import { mockAdminSession, mockStudentSession, mockNoSession } from '../../../setup/mocks';

describe('POST /api/students/resolve-roll-numbers', () => {
    beforeAll(async () => {
        await connectDB();
    });

    afterAll(async () => {
        await closeDB();
    });

    beforeEach(async () => {
        await clearDB();
    });

    it('should return 400 when no roll numbers are provided', async () => {
        mockAdminSession();
        const req = new NextRequest('http://localhost/api/students/resolve-roll-numbers', {
            method: 'POST',
            body: JSON.stringify({ rollNumbers: [] }),
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(400);
        expect(data.success).toBe(false);
    });

    it('should correctly resolve valid roll numbers and identify unresolved ones', async () => {
        mockAdminSession();
        // Seed database
        await Student.create([
            { rollNumber: 'S20220020001', name: 'John Doe', email: 'john@iiits.in' },
            { rollNumber: 'S20220020002', name: 'Jane Smith', email: 'jane@iiits.in' },
        ]);

        const req = new NextRequest('http://localhost/api/students/resolve-roll-numbers', {
            method: 'POST',
            body: JSON.stringify({ rollNumbers: ['S20220020001', 'S20220020002', 'S20220020003'] }),
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.data.found).toHaveLength(2);
        
        // Ensure resolved ones have required fields
        const resolvedRolls = data.data.found.map((r: { rollNumber: string }) => r.rollNumber);
        expect(resolvedRolls).toContain('S20220020001');
        expect(resolvedRolls).toContain('S20220020002');
        
        expect(data.data.missing).toEqual(['S20220020003']);
    });

    it('should handle malformed JSON', async () => {
        mockAdminSession();
        const req = new NextRequest('http://localhost/api/students/resolve-roll-numbers', {
            method: 'POST',
            body: 'invalid json',
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(500);
        expect(data.success).toBe(false);
    });

    it('should return 401 when not authenticated', async () => {
        mockNoSession();
        const req = new NextRequest('http://localhost/api/students/resolve-roll-numbers', {
            method: 'POST',
            body: JSON.stringify({ rollNumbers: ['S20220020001'] }),
        });
        const res = await POST(req);
        expect(res.status).toBe(401);
    });

    it('should return 403 when student tries to access', async () => {
        mockStudentSession();
        const req = new NextRequest('http://localhost/api/students/resolve-roll-numbers', {
            method: 'POST',
            body: JSON.stringify({ rollNumbers: ['S20220020001'] }),
        });
        const res = await POST(req);
        expect(res.status).toBe(403);
    });
});
