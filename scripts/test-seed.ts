import { connectDB, closeDB } from '../tests/setup/db';
import Admin from '../src/models/Admin';
import Student from '../src/models/Student';
import bcrypt from 'bcryptjs';

export const seedTestData = async () => {
    await connectDB();

    const hashedPassword = await bcrypt.hash('password123', 10);

    await Admin.create({
        email: 'admin@test.com',
        password: hashedPassword,
        name: 'Test Admin',
        role: 'admin',
    });

    await Student.create([
        {
            name: 'John Doe',
            email: 'john@student.com',
            rollNumber: 'R001',
            branch: 'CSE',
            passingOutYear: 2024,
            cgpa: 8.5,
            phone: '1234567890',
            status: 'unplaced',
        },
        {
            name: 'Jane Smith',
            email: 'jane@student.com',
            rollNumber: 'R002',
            branch: 'ECE',
            passingOutYear: 2024,
            cgpa: 9.0,
            phone: '0987654321',
            status: 'placed',
        },
    ]);

    console.log('Test data seeded!');
};

// If run directly
if (require.main === module) {
    seedTestData().then(() => closeDB()).catch(console.error);
}
