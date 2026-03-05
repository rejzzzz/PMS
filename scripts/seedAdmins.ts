import mongoose from "mongoose";
import dotenv from "dotenv";
import Admin from "../src/models/Admin";

// Load env vars
dotenv.config({ path: ".env.local" });

const seedAdmins = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI as string);
        console.log("MongoDB Connected");

        const initialAdmins = [
            { email: "devrejwanul@gmail.com" },
            { email: "rejwanul.h23@iiits.in" }
        ];

        for (const admin of initialAdmins) {
            const exists = await Admin.findOne({ email: admin.email });
            if (!exists) {
                await Admin.create({
                    email: admin.email,
                    role: "admin",
                });
                console.log(`Created admin: ${admin.email}`);
            } else {
                console.log(`Admin ${admin.email} already exists.`);
            }
        }

        console.log("Seeding complete!");
        process.exit(0);
    } catch (error) {
        console.error("Error with seeding data", error);
        process.exit(1);
    }
};

seedAdmins();
