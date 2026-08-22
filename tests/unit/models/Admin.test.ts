import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import Admin from '@/models/Admin';
import { connectDB, closeDB, clearDB } from '../../setup/db';

describe('Admin Model', () => {
    beforeAll(async () => {
        await connectDB();
    });

    afterAll(async () => {
        await closeDB();
    });

    beforeEach(async () => {
        await clearDB();
    });

    it('should create and save an admin successfully', async () => {
        const validAdmin = new Admin({
            username: 'testadmin',
            email: 'admin@iiits.in',
            password: 'password123',
        });
        const savedAdmin = await validAdmin.save();
        
        expect(savedAdmin._id).toBeDefined();
        expect(savedAdmin.username).toBe('testadmin');
        expect(savedAdmin.email).toBe('admin@iiits.in');
        expect(savedAdmin.role).toBe('admin'); // default role
    });

    it('should hash the password before saving', async () => {
        const admin = new Admin({
            username: 'testadmin',
            email: 'admin@iiits.in',
            password: 'password123',
        });
        const savedAdmin = await admin.save();
        
        expect(savedAdmin.password).toBeDefined();
        expect(savedAdmin.password).not.toBe('password123'); // should be hashed
    });

    it('should correctly compare valid and invalid passwords', async () => {
        const admin = new Admin({
            username: 'testadmin',
            email: 'admin@iiits.in',
            password: 'password123',
        });
        const savedAdmin = await admin.save();

        const isMatch = await savedAdmin.comparePassword('password123');
        expect(isMatch).toBe(true);

        const isNotMatch = await savedAdmin.comparePassword('wrongpassword');
        expect(isNotMatch).toBe(false);
    });

    it('should fail validation when required fields are missing', async () => {
        const invalidAdmin = new Admin({
            username: 'testadmin',
            // missing email and password
        });
        
        let error;
        try {
            await invalidAdmin.save();
        } catch (err) {
            error = err;
        }
        
        expect(error).toBeDefined();
        expect(error.errors.email).toBeDefined();
        expect(error.errors.password).toBeDefined();
    });

    it('should enforce unique username and email', async () => {
        const admin1 = new Admin({
            username: 'testadmin',
            email: 'admin@iiits.in',
            password: 'password123',
        });
        await admin1.save();

        const admin2 = new Admin({
            username: 'testadmin', // duplicate username
            email: 'admin2@iiits.in',
            password: 'password123',
        });
        
        await expect(admin2.save()).rejects.toThrow();

        const admin3 = new Admin({
            username: 'testadmin2',
            email: 'admin@iiits.in', // duplicate email
            password: 'password123',
        });

        await expect(admin3.save()).rejects.toThrow();
    });

    it('should convert username and email to lowercase', async () => {
        const admin = new Admin({
            username: 'TestAdmin',
            email: 'Admin@IIITS.IN',
            password: 'password123',
        });
        const savedAdmin = await admin.save();
        
        expect(savedAdmin.username).toBe('testadmin');
        expect(savedAdmin.email).toBe('admin@iiits.in');
    });
});
