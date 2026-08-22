import { vi } from 'vitest';

/**
 * Mock NextAuth getServerSession
 */
export const mockGetServerSession = vi.fn();

vi.mock('next-auth/next', () => ({
    getServerSession: (...args: any[]) => mockGetServerSession(...args),
}));

/**
 * Mock MongoDB Connect (so unit tests don't try to connect to the real DB)
 * Note: Integration tests will override this or just use the MongoMemoryServer.
 */
export const mockDbConnect = vi.fn();

vi.mock('@/lib/dbConnect', () => ({
    __esModule: true,
    default: (...args: any[]) => mockDbConnect(...args),
}));

/**
 * Session Factory Helpers
 */
export const mockAdminSession = (overrides = {}) => {
    mockGetServerSession.mockResolvedValue({
        user: {
            id: 'admin-id',
            name: 'Admin User',
            email: 'admin@iiits.in',
            role: 'admin',
            ...overrides,
        }
    });
};

export const mockStudentSession = (overrides = {}) => {
    mockGetServerSession.mockResolvedValue({
        user: {
            id: 'student-id',
            name: 'Student User',
            email: 'student@iiits.in',
            role: 'student',
            ...overrides,
        }
    });
};

export const mockNoSession = () => {
    mockGetServerSession.mockResolvedValue(null);
};
