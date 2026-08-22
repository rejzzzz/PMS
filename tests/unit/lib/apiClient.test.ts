import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiClient } from '@/lib/apiClient';

// Mock the global fetch
global.fetch = vi.fn();

describe('apiClient', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('should return data on successful response', async () => {
        const mockData = { success: true, data: { id: 1 } };
        (global.fetch as any).mockResolvedValueOnce({
            ok: true,
            json: async () => mockData,
        });

        const result = await apiClient('/api/test');
        expect(result).toEqual(mockData);
        expect(global.fetch).toHaveBeenCalledWith('/api/test', expect.any(Object));
    });

    it('should throw an error on non-ok response', async () => {
        (global.fetch as any).mockResolvedValueOnce({
            ok: false,
            status: 400,
            json: async () => ({ error: 'Bad Request' }),
        });

        await expect(apiClient('/api/test')).rejects.toThrow('Bad Request');
    });

    it('should fallback to default error message if none provided', async () => {
        (global.fetch as any).mockResolvedValueOnce({
            ok: false,
            status: 500,
            json: async () => ({}),
        });

        await expect(apiClient('/api/test')).rejects.toThrow('Request failed with status 500');
    });

    it('should merge custom headers', async () => {
        (global.fetch as any).mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true }),
        });

        await apiClient('/api/test', {
            headers: { 'X-Custom': 'test' }
        });

        expect(global.fetch).toHaveBeenCalledWith('/api/test', expect.objectContaining({
            headers: {
                'Content-Type': 'application/json',
                'X-Custom': 'test'
            }
        }));
    });
});
