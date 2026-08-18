// src/lib/dbConnect.ts
import mongoose from "mongoose";
import { dbConfig, validateConfig } from "@/lib/config";

declare global {
    // eslint-disable-next-line no-var
    var _mongooseCache: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

let cached = global._mongooseCache;

if (!cached) {
    cached = global._mongooseCache = { conn: null, promise: null };
}

async function dbConnect() {
    if (cached.conn) {
        return cached.conn;
    }

    // Validate required env vars up-front — fails fast with a clear message
    validateConfig();

    if (!cached.promise) {
        const opts: mongoose.ConnectOptions = {
            bufferCommands: false,
            // Tags this connection in MongoDB Atlas & Docker logs
            // so you can instantly see "pms-dev" vs "pms-prod"
            appName: dbConfig.appName,
        };

        cached.promise = mongoose
            .connect(dbConfig.uri, opts)
            .then((m) => {
                const env = process.env.NODE_ENV ?? "development";
                const dbName = m.connection.name;
                console.log(`✅ MongoDB Connected [${env}] → ${dbName} (${dbConfig.appName})`);
                return m;
            })
            .catch((err) => {
                console.error(`❌ MongoDB Connection Error [${process.env.NODE_ENV}]:`, err.message);
                throw err;
            });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null; // Reset promise on error so next call retries
        throw e;
    }

    return cached.conn;
}

export default dbConnect;
