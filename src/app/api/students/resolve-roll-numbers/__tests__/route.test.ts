import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { POST } from '../route';
import { NextRequest } from 'next/server';
import { connectDB, closeDB, clearDB } from '../../../../../../tests/setup/db';
import Student from '../../../../../models/Student';

// Mock requireAdmin to bypass authentication
vi.mock('@/lib/apiAuth', () => ({
    requireAdmin: vi.fn().mockResolvedValue({ user: { role: 'admin' } }),
    safeErrorMessage: vi.fn((e) => e?.message || 'Unknown error'),
}));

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
        const resolvedRolls = data.data.found.map((r: any) => r.rollNumber);
        expect(resolvedRolls).toContain('S20220020001');
        expect(resolvedRolls).toContain('S20220020002');
        
        expect(data.data.missing).toEqual(['S20220020003']);
    });

    it('should handle malformed JSON', async () => {
        const req = new NextRequest('http://localhost/api/students/resolve-roll-numbers', {
            method: 'POST',
            body: 'invalid json',
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(500);
        expect(data.success).toBe(false);
    });
});
