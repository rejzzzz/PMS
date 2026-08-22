import '@testing-library/jest-dom';
import { vi } from 'vitest';
import './tests/setup/mocks';

// Set test environment variables required by NextAuth and config
process.env.NEXTAUTH_SECRET = 'test-secret';
process.env.JWT_SECRET = 'test-jwt-secret';

// Mock Next.js router
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        prefetch: vi.fn(),
        back: vi.fn(),
    }),
    useSearchParams: () => new URLSearchParams(),
    usePathname: () => '',
}));
