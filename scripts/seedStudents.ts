// Seed realistic student data for testing filters
// Usage: npx tsx scripts/seedStudents.ts

import { promises as fs } from "fs";
import path from "path";
import bcrypt from "bcryptjs";

async function loadEnv() {
    if (process.env.MONGODB_URI) return;

    try {
        const envPath = path.join(__dirname, "../.env.local");
        const content = await fs.readFile(envPath, "utf8");
        content.split("\n").forEach((line) => {
            const trimmedLine = line.trim();
            if (!trimmedLine || trimmedLine.startsWith("#")) return;
            const [key, ...valueParts] = trimmedLine.split("=");
            const value = valueParts.join("=").trim();
            if (key && value) {
                process.env[key.trim()] = value.replace(/^['"]|['"]$/g, "");
            }
        });
        console.log("Loaded environment from .env.local");
    } catch (_err) {
        console.warn(
            "Could not load .env.local, relying on system environment.",
        );
    }
}

async function loadModules() {
    await loadEnv();
    const { default: dbConnect } = await import("../src/lib/dbConnect.js");
    const { default: Student } = await import("../src/models/Student.js");
    const { default: Company } = await import("../src/models/Company.js");
    return { dbConnect, Student, Company };
}

// Helper functions for generating realistic data
function randomElement<T>(arr: readonly T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals: number = 2): number {
    return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomBoolean(probability: number = 0.5): boolean {
    return Math.random() < probability;
}

const firstNames = [
    "Aarav",
    "Vivaan",
    "Aditya",
    "Vihaan",
    "Arjun",
    "Sai",
    "Arnav",
    "Ayaan",
    "Krishna",
    "Ishaan",
    "Shaurya",
    "Atharv",
    "Advait",
    "Pranav",
    "Dhruv",
    "Aryan",
    "Reyansh",
    "Kabir",
    "Aadhya",
    "Ananya",
    "Diya",
    "Ira",
    "Kiara",
    "Navya",
    "Pari",
    "Saanvi",
    "Sara",
    "Shanaya",
    "Anika",
    "Avni",
    "Myra",
    "Riya",
    "Tara",
    "Zara",
    "Aditi",
    "Kavya",
    "Nisha",
    "Priya",
    "Shreya",
    "Tanvi",
    "Rohan",
    "Karan",
    "Rahul",
    "Varun",
    "Nikhil",
    "Amit",
    "Raj",
    "Vikram",
    "Akash",
    "Harsh",
];

const lastNames = [
    "Sharma",
    "Verma",
    "Patel",
    "Kumar",
    "Singh",
    "Reddy",
    "Gupta",
    "Joshi",
    "Rao",
    "Nair",
    "Iyer",
    "Menon",
    "Desai",
    "Mehta",
    "Shah",
    "Agarwal",
    "Bansal",
    "Chopra",
    "Malhotra",
    "Kapoor",
    "Bhatia",
    "Khanna",
    "Sethi",
    "Arora",
    "Sinha",
    "Jain",
    "Saxena",
    "Pandey",
    "Mishra",
    "Tiwari",
    "Yadav",
    "Chauhan",
    "Rajput",
    "Thakur",
    "Pillai",
    "Naidu",
    "Chowdhury",
    "Das",
    "Ghosh",
    "Bose",
];

const branches = ["CSE", "ECE", "AI/DS"] as const;
const genders = ["Male", "Female", "Other"] as const;
const eligibilityStatuses = ["Yes", "No", ""] as const;
const onOffStatuses = ["On Campus", "Off Campus", ""] as const;

interface GeneratedOffer {
    company: unknown;
    type: string;
    stipend?: number;
    ctc?: number;
}

interface GeneratedStudent {
    rollNumber: string;
    name: string;
    passingOutYear: number;
    branch: string;
    gender: string;
    cgpa: number;
    backlogs: number;
    mobile: string;
    email: string;
    placementOpted: boolean;
    petStatuses: { t1: boolean; t2: boolean; t3: boolean };
    eligibilityStatus: string;
    attendance: number;
    slpOnly: boolean;
    fteOnly: boolean;
    lorApplied: boolean;
    password?: string;
    role: string;
    placed?: boolean;
    onOff?: string;
    stipend?: number;
    slpFte?: boolean;
    ctc?: number;
    offer2?: boolean;
    ctc2?: number;
    offers?: GeneratedOffer[];
}

function generateStudent(index: number, year: number, companies: { _id: unknown }[]): GeneratedStudent {
    const rollNumber = `S${year}${String(index).padStart(4, "0")}`;
    const firstName = randomElement(firstNames);
    const lastName = randomElement(lastNames);
    const name = `${firstName} ${lastName}`;
    const branch = randomElement(branches);
    const gender = randomElement(genders);
    const cgpa = randomFloat(5.5, 10.0, 2);
    const backlogs =
        cgpa < 6.5
            ? randomInt(0, 3)
            : cgpa < 7.5
                ? randomInt(0, 2)
                : randomInt(0, 1);
    const mobile = `${randomInt(6, 9)}${String(randomInt(0, 999999999)).padStart(9, "0")}`;
    const email = `${rollNumber.toLowerCase()}@iiits.in`;

    const placementOpted = randomBoolean(0.95);
    const attendance = randomFloat(70, 100, 1);
    const eligibilityStatus =
        attendance >= 75 && cgpa >= 6.0
            ? "Yes"
            : randomElement(eligibilityStatuses);

    // Placement status based on year and CGPA
    const isOlderBatch = year <= 2022;
    const placementProbability = isOlderBatch
        ? cgpa >= 8.0
            ? 0.9
            : cgpa >= 7.0
                ? 0.7
                : 0.5
        : 0.3;
    const placed =
        placementOpted &&
        eligibilityStatus === "Yes" &&
        randomBoolean(placementProbability);

    const student: GeneratedStudent = {
        rollNumber,
        name,
        passingOutYear: year + 4,
        branch,
        gender,
        cgpa,
        backlogs,
        mobile,
        email,
        placementOpted,
        petStatuses: {
            t1: randomBoolean(0.3),
            t2: randomBoolean(0.2),
            t3: randomBoolean(0.1),
        },
        eligibilityStatus,
        attendance,
        slpOnly: randomBoolean(0.15),
        fteOnly: randomBoolean(0.7),
        lorApplied: randomBoolean(0.2),
        password: "student123",
        role: "student",
    };

    // Add placement details if placed
    if (placed) {
        student.placed = true;
        student.onOff = randomElement(["On Campus", "Off Campus"]);

        const isInternship = randomBoolean(0.4);
        if (isInternship) {
            student.stipend = randomInt(15, 100) * 1000;
            student.slpFte = randomBoolean(0.6);
        } else {
            student.ctc = randomFloat(3.5, 45.0, 1);
        }

        // Some students have multiple offers
        if (randomBoolean(0.25)) {
            student.offer2 = true;
            student.ctc2 = randomFloat(3.5, 40.0, 1);
        }

        // Generate offers array
        const numOffers = randomInt(1, student.offer2 ? 3 : 2);
        student.offers = [];
        for (let i = 0; i < numOffers && companies.length > 0; i++) {
            const company = randomElement(companies);
            const offerType = randomElement(["Internship", "Full-Time", "PPO"]);
            const offer: GeneratedOffer = {
                company: company._id,
                type: offerType,
            };

            if (offerType === "Internship") {
                offer.stipend = randomInt(15, 100) * 1000;
            } else {
                offer.ctc = randomFloat(3.5, 45.0, 1);
            }

            student.offers.push(offer);
        }
    }

    return student;
}

async function main() {
    const startTime = Date.now();
    console.log("Starting student seeding...\n");

    const defaultHashedPassword = await bcrypt.hash("student123", 10);

    const { dbConnect, Student, Company } = await loadModules();

    if (!process.env.MONGODB_URI) {
        console.error(
            "MONGODB_URI is not set. Please set it in your environment.",
        );
        process.exit(1);
    }

    await dbConnect();

    // Fetch existing companies for offer references
    const companies = await Company.find().lean();
    console.log(`Found ${companies.length} companies in database\n`);

    const batches = [2019, 2020, 2021, 2022, 2023, 2024];
    const studentsPerBatch = 120; // Realistic batch size

    let totalInserted = 0;
    let totalUpdated = 0;

    for (const year of batches) {
        console.log(`Seeding batch ${year}...`);
        const batchStudents = [];

        for (let i = 1; i <= studentsPerBatch; i++) {
            const student = generateStudent(i, year, companies);
            student.password = defaultHashedPassword;
            batchStudents.push(student);
        }

        // Bulk upsert
        for (const student of batchStudents) {
            const result = await Student.updateOne(
                { rollNumber: student.rollNumber },
                { $set: student },
                { upsert: true },
            );

            if (result.upsertedCount) totalInserted++;
            if (result.modifiedCount) totalUpdated++;
        }

        console.log(
            `  ✓ Batch ${year}: ${studentsPerBatch} students processed`,
        );
    }

    const elapsed = Date.now() - startTime;

    console.log("\n" + "=".repeat(50));
    console.log("Seeding Summary:");
    console.log("=".repeat(50));
    console.log(`Total Students Inserted: ${totalInserted}`);
    console.log(`Total Students Updated: ${totalUpdated}`);
    console.log(`Total Batches: ${batches.length}`);
    console.log(`Time Elapsed: ${(elapsed / 1000).toFixed(2)}s`);
    console.log("=".repeat(50));

    // Generate statistics
    const stats = await Student.aggregate([
        {
            $group: {
                _id: null,
                totalStudents: { $sum: 1 },
                placedStudents: { $sum: { $cond: ["$placed", 1, 0] } },
                avgCgpa: { $avg: "$cgpa" },
                avgCtc: { $avg: "$ctc" },
            },
        },
    ]);

    if (stats.length > 0) {
        console.log("\nDatabase Statistics:");
        console.log(`Total Students: ${stats[0].totalStudents}`);
        console.log(`Placed Students: ${stats[0].placedStudents}`);
        console.log(`Average CGPA: ${stats[0].avgCgpa.toFixed(2)}`);
        console.log(
            `Average CTC: ${stats[0].avgCtc ? stats[0].avgCtc.toFixed(2) + " LPA" : "N/A"}`,
        );
    }

    process.exit(0);
}

(async () => {
    try {
        await main();
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
})();
