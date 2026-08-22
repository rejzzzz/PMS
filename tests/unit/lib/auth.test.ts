import { describe, it, expect, vi, beforeEach, afterAll, beforeAll } from 'vitest';
import { authOptions } from '@/lib/auth';
import { connectDB, closeDB, clearDB } from '../../setup/db';
import Admin from '@/models/Admin';
import Student from '@/models/Student';

// We need the raw authorize function to test it
const credentialsProvider = authOptions.providers.find((p: any) => p.name === 'Credentials') as any;
const authorize = credentialsProvider?.options?.authorize;

describe('auth.ts - NextAuth Configuration', () => {
    beforeAll(async () => {
        await connectDB();
    });

    afterAll(async () => {
        await closeDB();
    });

    beforeEach(async () => {
        await clearDB();
    });

    describe('authorize()', () => {
        it('should return null when username or password is missing', async () => {
            expect(await authorize({ username: 'admin' })).toBeNull();
            expect(await authorize({ password: 'password' })).toBeNull();
            expect(await authorize({})).toBeNull();
        });

        it('should authenticate an admin by username', async () => {
            await Admin.create({ username: 'admin', email: 'admin@iiits.in', password: 'password123' });
            
            const user = await authorize({ username: 'admin', password: 'password123' });
            
            expect(user).not.toBeNull();
            expect(user.role).toBe('admin');
            expect(user.email).toBe('admin@iiits.in');
        });

        it('should authenticate an admin by email', async () => {
            await Admin.create({ username: 'admin2', email: 'admin2@iiits.in', password: 'password123' });
            
            const user = await authorize({ username: 'admin2@iiits.in', password: 'password123' });
            
            expect(user).not.toBeNull();
            expect(user.role).toBe('admin');
            expect(user.name).toBe('admin2');
        });

        it('should return null for admin with incorrect password', async () => {
            await Admin.create({ username: 'admin', email: 'admin@iiits.in', password: 'password123' });
            
            const user = await authorize({ username: 'admin', password: 'wrongpassword' });
            
            expect(user).toBeNull();
        });

        it('should authenticate a student by email', async () => {
            await Student.create({ 
                name: 'Student One', 
                email: 'student1@iiits.in', 
                rollNumber: 'S2022001', 
                password: 'password123' 
            });
            
            const user = await authorize({ username: 'student1@iiits.in', password: 'password123' });
            
            expect(user).not.toBeNull();
            expect(user.role).toBe('student');
            expect(user.email).toBe('student1@iiits.in');
        });

        it('should authenticate a student by rollNumber', async () => {
            await Student.create({ 
                name: 'Student Two', 
                email: 'student2@iiits.in', 
                rollNumber: 'S2022002', 
                password: 'password123' 
            });
            
            const user = await authorize({ username: 's2022002', password: 'password123' }); // case-insensitive username input for roll number
            
            expect(user).not.toBeNull();
            expect(user.role).toBe('student');
            expect(user.name).toBe('Student Two');
        });

        it('should return null for student with incorrect password', async () => {
            await Student.create({ 
                name: 'Student', 
                email: 'student@iiits.in', 
                rollNumber: 'S2022003', 
                password: 'password123' 
            });
            
            const user = await authorize({ username: 'student@iiits.in', password: 'wrongpassword' });
            
            expect(user).toBeNull();
        });

        it('should return null for non-existent credentials', async () => {
            const user = await authorize({ username: 'nobody', password: 'password123' });
            expect(user).toBeNull();
        });
    });

    describe('jwt() callback', () => {
        it('should enrich token with user data on initial sign in', async () => {
            const jwtCallback = authOptions.callbacks?.jwt as any;
            const token = { id: 'old-id' };
            const user = { id: '123', email: 'test@iiits.in', name: 'Test', role: 'admin' };
            
            const result = await jwtCallback({ token, user });
            
            expect(result.id).toBe('123');
            expect(result.email).toBe('test@iiits.in');
            expect(result.name).toBe('Test');
            expect(result.role).toBe('admin');
        });
    });

    describe('session() callback', () => {
        it('should transfer token data to session.user', async () => {
            const sessionCallback = authOptions.callbacks?.session as any;
            const session = { user: {} };
            const token = { id: '123', email: 'test@iiits.in', name: 'Test', role: 'admin' };
            
            const result = await sessionCallback({ session, token });
            
            expect(result.user.id).toBe('123');
            expect(result.user.email).toBe('test@iiits.in');
            expect(result.user.name).toBe('Test');
            expect(result.user.role).toBe('admin');
        });
    });
});
