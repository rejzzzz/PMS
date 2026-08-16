/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    typescript: {
        ignoreBuildErrors: true,
    },
    eslint: {
        ignoreDuringBuilds: true,
    },
    async headers() {
        return [
            {
                source: "/(.*)",
                headers: [
                    {
                        key: "Content-Security-Policy",
                        value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com; connect-src 'self' http://localhost:3000 https://accounts.google.com https://oauth2.googleapis.com https://www.googleapis.com https://googleapis.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;",
                    },
                ],
            },
        ];
    },
    // Note: env vars are auto-loaded by Next.js from .env, .env.development,
    // .env.production, .env.local, and .env.*.local files.
    // No need to re-declare them here.
};

export default nextConfig;
