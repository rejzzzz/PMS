import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import Student from '@/models/Student';
import { connectDB, closeDB, clearDB } from '../../setup/db';

describe('Student Model', () => {
    beforeAll(async () => {
        await connectDB();
    });

    afterAll(async () => {
        await closeDB();
    });

    beforeEach(async () => {
        await clearDB();
    });

    const getValidStudentData = () => ({
        rollNumber: 'S2022001',
        name: 'Test Student',
        email: 'student@iiits.in',
        password: 'password123',
        branch: 'CSE',
        passingOutYear: 2026,
        cgpa: 8.5
    });

    it('should create and save a student successfully', async () => {
        const student = new Student(getValidStudentData());
        const savedStudent = await student.save();
        
        expect(savedStudent._id).toBeDefined();
        expect(savedStudent.rollNumber).toBe('S2022001');
        expect(savedStudent.role).toBe('student'); // default role
        expect(savedStudent.backlogs).toBe(0); // default value
        expect(savedStudent.placed).toBe(false); // default value
    });

    it('should hash the password before saving', async () => {
        const student = new Student(getValidStudentData());
        const savedStudent = await student.save();
        
        expect(savedStudent.password).toBeDefined();
        expect(savedStudent.password).not.toBe('password123'); // should be hashed
    });

    it('should correctly compare valid and invalid passwords', async () => {
        const student = new Student(getValidStudentData());
        const savedStudent = await student.save();

        const isMatch = await savedStudent.comparePassword('password123');
        expect(isMatch).toBe(true);

        const isNotMatch = await savedStudent.comparePassword('wrongpassword');
        expect(isNotMatch).toBe(false);
    });

    describe('Validation', () => {
        it('should fail when rollNumber format is invalid', async () => {
            const data = getValidStudentData();
            data.rollNumber = '12345'; // must start with S
            
            const student = new Student(data);
            await expect(student.save()).rejects.toThrow(/not a valid roll number/);
        });

        it('should fail when email does not end with @iiits.in', async () => {
            const data = getValidStudentData();
            data.email = 'student@gmail.com';
            
            const student = new Student(data);
            await expect(student.save()).rejects.toThrow(/not a valid email/);
        });

        it('should fail when mobile number is invalid', async () => {
            const data = getValidStudentData() as any;
            data.mobile = '12345'; // too short, doesn't start with 6-9
            
            const student = new Student(data);
            await expect(student.save()).rejects.toThrow(/not a valid Indian mobile number/);
        });

        it('should allow empty mobile number', async () => {
            const data = getValidStudentData() as any;
            data.mobile = '';
            
            const student = new Student(data);
            await expect(student.save()).resolves.toBeDefined();
        });

        it('should fail when cgpa is out of range', async () => {
            const data = getValidStudentData();
            data.cgpa = 11;
            
            const student = new Student(data);
            await expect(student.save()).rejects.toThrow(/CGPA cannot be more than 10/);
            
            data.cgpa = -1;
            const student2 = new Student(data);
            await expect(student2.save()).rejects.toThrow(/CGPA cannot be negative/);
        });

        it('should fail when branch is invalid', async () => {
            const data = getValidStudentData() as any;
            data.branch = 'INVALID';
            
            const student = new Student(data);
            await expect(student.save()).rejects.toThrow(/is not a supported branch/);
        });

        it('should fail when required fields are missing', async () => {
            const student = new Student({});
            
            let error;
            try {
                await student.save();
            } catch (err) {
                error = err;
            }
            
            expect(error).toBeDefined();
            expect(error.errors.rollNumber).toBeDefined();
            expect(error.errors.name).toBeDefined();
            expect(error.errors.email).toBeDefined();
        });
    });
});
