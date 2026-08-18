/**
 * scripts/seedAdmins.ts
 *
 * Seeds initial admin accounts into the database.
 * Run with: pnpm seed:admins
 *
 * IMPORTANT: Update the admins array below before running in production.
 * Passwords are hashed automatically by the Admin model's pre-save hook.
 */
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";

// Load env vars — picks up MONGODB_URI from .env.local (dev) or .env.production.local (prod)
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
if (process.env.NODE_ENV === "production") {
    dotenv.config({ path: path.resolve(process.cwd(), ".env.production.local") });
}

// Must be imported after dotenv.config so MONGODB_URI is available
import Admin from "../src/models/Admin";

const admins = [
    {
        username: "admin",
        email: "admin@iiits.in",
        password: "admin@iiits2025",
    },
    {
        username: "rejwanul",
        email: "rejwanul.h23@iiits.in",
        password: "admin@2027",
    },
];

const seed = async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.error("❌ MONGODB_URI is not set. Check .env.local or .env.production.local");
        process.exit(1);
    }

    try {
        await mongoose.connect(uri);
        console.log(`✅ Connected to MongoDB`);

        for (const adminData of admins) {
            const exists = await Admin.findOne({
                $or: [
                    { email: adminData.email },
                    { username: adminData.username },
                ],
            });

            if (exists) {
                console.log(`⏭  Admin '${adminData.username}' already exists — skipping.`);
            } else {
                await Admin.create(adminData); // password is hashed by pre-save hook
                console.log(`✅ Created admin: ${adminData.username} (${adminData.email})`);
            }
        }

        console.log("\n🎉 Admin seeding complete!");
        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding failed:", error);
        process.exit(1);
    }
};

seed();
