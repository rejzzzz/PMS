import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    test: {
        workspace: false, // Ensure it doesn't try to load workspace files if present
        projects: [
            {
                plugins: [react()],
                test: {
                    name: 'unit',
                    include: ['tests/unit/**/*.test.ts', 'src/**/*.test.ts', 'src/**/*.test.tsx'],
                    environment: 'jsdom',
                    globals: true,
                    setupFiles: ['./vitest.setup.ts'],
                    alias: {
                        '@': path.resolve(__dirname, './src'),
                    },
                }
            },
            {
                test: {
                    name: 'integration',
                    include: ['tests/integration/**/*.test.ts'],
                    exclude: ['**/node_modules/**', 'src/**'],
                    environment: 'node',
                    globals: true,
                    setupFiles: ['./vitest.setup.ts'],
                    alias: {
                        '@': path.resolve(__dirname, './src'),
                    },
                }
            }
        ]
    },
});
