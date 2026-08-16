/**
 * src/lib/config.ts
 *
 * Central configuration module — single source of truth for all env-var-backed config.
 * All server-side code should import from here instead of reading process.env directly.
 *
 * Environment file loading order (highest priority wins):
 *   .env.local              → dev secrets (git-ignored, your local machine)
 *   .env.production.local   → prod secrets (git-ignored, CI/server only)
 *   .env.development        → dev non-secret overrides (committed)
 *   .env.production         → prod non-secret overrides (committed)
 *   .env                    → shared base defaults (committed)
 */

const isProd = process.env.NODE_ENV === "production";

// ─── Database ────────────────────────────────────────────────────────────────

export const dbConfig = {
    /**
     * Full MongoDB connection URI.
     * Dev:  set in .env.local          → e.g. mongodb+srv://.../pms-dev
     * Prod: set in .env.production.local → e.g. mongodb+srv://.../pms-prod
     * Docker: mongodb://mongo:27017/pms-dev  (just change .env.local, no code change needed)
     */
    uri: process.env.MONGODB_URI!,

    /**
     * App name tag passed to the MongoDB driver.
     * Shows up in Atlas dashboard and Docker logs — makes it easy to identify
     * which environment is connected.
     */
    appName: isProd ? "pms-prod" : "pms-dev",
};

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authConfig = {
    jwtSecret: process.env.JWT_SECRET!,
    nextAuthSecret: process.env.NEXTAUTH_SECRET!,
    devBypass: process.env.NEXTAUTH_DEV_BYPASS === "true",
};

// ─── App / Feature Flags ─────────────────────────────────────────────────────

export const appConfig = {
    isDev: !isProd,
    isProd,
    /** "demo" (use seeded data) or "live" (use real DB data) */
    dataMode: (process.env.NEXT_PUBLIC_DATA_MODE ?? "demo") as "demo" | "live",
};

// ─── Validation ──────────────────────────────────────────────────────────────

/**
 * Validates that all required environment variables are present.
 * Call this at the entry point of any server-side module that needs DB/auth config.
 * Throws a clear, actionable error if any required var is missing.
 */
export function validateConfig(): void {
    const required: string[] = ["MONGODB_URI", "NEXTAUTH_SECRET", "JWT_SECRET"];
    const missing = required.filter((key) => !process.env[key]);

    if (missing.length > 0) {
        const envFile = isProd ? ".env.production.local" : ".env.local";
        throw new Error(
            `[Config] Missing required environment variables: ${missing.join(", ")}\n` +
            `→ Make sure ${envFile} is configured correctly.\n` +
            `→ Current environment: ${process.env.NODE_ENV ?? "unknown"}`
        );
    }
}
