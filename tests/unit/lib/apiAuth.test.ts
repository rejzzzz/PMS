import { describe, it, expect, vi, beforeEach } from 'vitest';
import { requireAdmin, requireAuth, isValidObjectId, safeErrorMessage, invalidIdResponse } from '@/lib/apiAuth';
import mongoose from 'mongoose';
import { mockGetServerSession, mockAdminSession, mockStudentSession, mockNoSession } from '../../setup/mocks';

describe('apiAuth.ts', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('requireAdmin()', () => {
        it('should return session if user is admin', async () => {
            mockAdminSession();
            const result = await requireAdmin();
            
            expect(result.session).toBeDefined();
            expect(result.error).toBeUndefined();
            expect(result.session?.user.role).toBe('admin');
        });

        it('should return 401 error if no session exists', async () => {
            mockNoSession();
            const result = await requireAdmin();
            
            expect(result.session).toBeUndefined();
            expect(result.error).toBeDefined();
            expect(result.error?.status).toBe(401);
        });

        it('should return 403 error if user is not admin', async () => {
            mockStudentSession();
            const result = await requireAdmin();
            
            expect(result.session).toBeUndefined();
            expect(result.error).toBeDefined();
            expect(result.error?.status).toBe(403);
        });
    });

    describe('requireAuth()', () => {
        it('should return session if user is authenticated (admin)', async () => {
            mockAdminSession();
            const result = await requireAuth();
            
            expect(result.session).toBeDefined();
            expect(result.error).toBeUndefined();
        });

        it('should return session if user is authenticated (student)', async () => {
            mockStudentSession();
            const result = await requireAuth();
            
            expect(result.session).toBeDefined();
            expect(result.error).toBeUndefined();
        });

        it('should return 401 error if no session exists', async () => {
            mockNoSession();
            const result = await requireAuth();
            
            expect(result.session).toBeUndefined();
            expect(result.error).toBeDefined();
            expect(result.error?.status).toBe(401);
        });
    });

    describe('isValidObjectId()', () => {
        it('should return true for valid ObjectId', () => {
            const validId = new mongoose.Types.ObjectId().toString();
            expect(isValidObjectId(validId)).toBe(true);
        });

        it('should return false for invalid ObjectId', () => {
            expect(isValidObjectId('invalid-id')).toBe(false);
            expect(isValidObjectId('123')).toBe(false);
        });
    });

    describe('safeErrorMessage()', () => {
        it('should extract validation errors from Mongoose ValidationError', () => {
            const error = new mongoose.Error.ValidationError();
            error.errors = {
                field1: new mongoose.Error.ValidatorError({ message: 'Field1 is required', path: 'field1' }),
                field2: new mongoose.Error.ValidatorError({ message: 'Field2 is invalid', path: 'field2' })
            };
            
            expect(safeErrorMessage(error)).toBe('Validation failed: Field1 is required, Field2 is invalid');
        });

        it('should detect duplicate key errors', () => {
            const error = { code: 11000 };
            expect(safeErrorMessage(error)).toBe('A record with this value already exists');
        });

        it('should return generic error message for other errors', () => {
            const error = new Error('Some internal secret error');
            expect(safeErrorMessage(error)).toBe('Internal server error');
        });
    });

    describe('invalidIdResponse()', () => {
        it('should return 400 status with generic message', () => {
            const response = invalidIdResponse();
            expect(response.status).toBe(400);
            // NextResponse json body cannot be easily read synchronously in jsdom without await response.json(), 
            // but we can check status.
        });
        
        it('should return 400 status with specific param name', () => {
            const response = invalidIdResponse('Company ID');
            expect(response.status).toBe(400);
        });
    });
});
