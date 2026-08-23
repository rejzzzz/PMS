// Seed demo data from raw/demoData.json into MongoDB
// Usage:
//   pnpm seed:demo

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
		console.warn("Could not load .env.local, relying on system environment.");
	}
}

async function loadModules() {
	await loadEnv();
	// Import ESM modules from CommonJS via dynamic import
	const { default: dbConnect } = await import("../src/lib/dbConnect.js");
	const { default: Student } = await import("../src/models/Student.js");
	const { default: Company } = await import("../src/models/Company.js");
	const { default: EOI } = await import("../src/models/EOI.js");
	const { default: RecruitmentProcess } = await import(
		"../src/models/RecruitmentProcess.js"
	);

	return { dbConnect, Student, Company, EOI, RecruitmentProcess };
}

async function readDemoData() {
	const filePath = path.join(__dirname, "./../public/demoData.json");
	const raw = await fs.readFile(filePath, "utf8");
	return JSON.parse(raw);
}

function stripId(obj: Record<string, unknown>) {
	if (!obj) return obj;
	const rest = { ...obj };
	delete rest._id;
	return rest;
}

async function main() {
	const startTime = Date.now();
	const { dbConnect, Student, Company, EOI, RecruitmentProcess } =
		await loadModules();

	if (!process.env.MONGODB_URI) {
		console.error(
			"MONGODB_URI is not set. Please set it in your environment."
		);
		process.exit(1);
	}

	await dbConnect();

	const data = await readDemoData();

	const summary = {
		companiesUpserted: 0,
		studentsUpserted: 0,
		eoisUpserted: 0,
		recruitmentsUpserted: 0,
	};

	// 1) Companies
	const companyIdMapByName = new Map();
	for (const company of data.companies || []) {
		const doc = stripId(company);
		await Company.updateOne(
			{ name: doc.name },
			{ $set: doc },
			{ upsert: true }
		);
		const saved = await Company.findOne({ name: doc.name }).lean() as { _id: unknown; name: string } | null;
		if (saved) {
			companyIdMapByName.set(saved.name, saved._id);
			summary.companiesUpserted += 1;
		}
	}

	// 2) Students — upsert by rollNumber
	// Default password: the student's roll number (hashed).
	// bcrypt is called directly here because updateOne bypasses Mongoose pre-save hooks.
	for (const student of data.students || []) {
		const doc = stripId(student);
		// Only set password if the student doesn't already have one
		const existing = await Student.findOne({ rollNumber: doc.rollNumber }).select("+password");
		if (!existing?.password) {
			const hashedPassword = await bcrypt.hash(String(doc.rollNumber), 10);
			doc.password = hashedPassword;
		}
		await Student.updateOne(
			{ rollNumber: doc.rollNumber },
			{ $set: doc },
			{ upsert: true, timestamps: false }
		);
		summary.studentsUpserted += 1;
	}

	// Fetch inserted/updated students to map demo ids to actual ObjectIds
	const rollNumbers = (data.students || []).map((s: { rollNumber: string }) => s.rollNumber);
	const dbStudents = await Student.find({ rollNumber: { $in: rollNumbers } })
		.select({ rollNumber: 1 })
		.lean() as { rollNumber: string; _id: unknown }[];
	const studentByRoll = new Map(dbStudents.map((s) => [s.rollNumber, s]));
	const demoStudentIdToObjectId = new Map();
	for (const s of data.students || []) {
		const dbs = studentByRoll.get(s.rollNumber);
		if (dbs) demoStudentIdToObjectId.set(s._id, dbs._id);
	}

	// 3) EOIs
	// Upsert by formId (assumed unique) and map demo _id -> ObjectId
	const demoEoiIdToObjectId = new Map();
	for (const eoi of data.eois || []) {
		const doc = stripId(eoi);
		await EOI.updateOne({ formId: doc.formId }, { $set: doc }, { upsert: true });
		const saved = await EOI.findOne({ formId: doc.formId }).lean() as { _id: unknown } | null;
		if (saved) {
			demoEoiIdToObjectId.set(eoi._id, saved._id);
			summary.eoisUpserted += 1;
		}
	}

	// 4) Recruitment Processes
	// For each, resolve its EOI reference and remap round student references
	for (const rp of data.recruitmentProcesses || []) {
		const eoiId = demoEoiIdToObjectId.get(rp.eoi);
		if (!eoiId) {
			console.warn(
				`Skipping recruitment for ${rp.companyName} - ${rp.jobTitle}: EOI not found`
			);
			continue;
		}

		// Copy and transform rounds
		const rounds = (rp.rounds || []).map((rnd: { _id?: unknown; students?: { student: string; [key: string]: unknown }[]; [key: string]: unknown }) => {
			const { _id: _rid, students = [], ...restRound } = rnd;
			const transformedStudents = (students || [])
				.map((sr) => {
					const { student: demoSid, ...rest } = sr;
					const objectId = demoStudentIdToObjectId.get(demoSid);
					if (!objectId) return null; // drop entries we cannot map
					return { student: objectId, ...rest };
				})
				.filter(Boolean);
			return { ...restRound, students: transformedStudents };
		});

		const payload = {
			eoi: eoiId,
			companyName: rp.companyName,
			jobTitle: rp.jobTitle,
			status: rp.status,
			rounds,
			createdAt: rp.createdAt ? new Date(rp.createdAt) : undefined,
			updatedAt: rp.updatedAt ? new Date(rp.updatedAt) : undefined,
		};

		await RecruitmentProcess.updateOne(
			{ eoi: eoiId },
			{ $set: payload },
			{ upsert: true }
		);

		const savedRp = await RecruitmentProcess.findOne({ eoi: eoiId }).lean() as { _id: unknown } | null;
		if (savedRp) {
			// back-link to EOI
			await EOI.updateOne(
				{ _id: eoiId },
				{ $set: { recruitmentProcess: savedRp._id } }
			);
			summary.recruitmentsUpserted += 1;
		}
	}

	const ms = Date.now() - startTime;
	console.log("Seeding completed.");
	console.table(summary);
	console.log(`Elapsed: ${ms}ms`);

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

