import { safeErrorMessage } from "@/lib/apiAuth";

export const REQUIRED_STUDENT_FIELDS = [
    "rollNumber",
    "name",
    "email",
] as const;

export const IMPORTABLE_STUDENT_FIELDS = [
    "rollNumber", "name", "passingOutYear", "branch", "gender",
    "cgpa", "backlogs", "mobile", "email", "placementOpted",
    "eligibilityStatus", "attendance",
] as const;

export type ImportableStudentField = (typeof IMPORTABLE_STUDENT_FIELDS)[number];

export function parseCSV(text: string): string[][] {
    const lines = text
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .split("\n")
        .filter((line) => line.trim() !== "");

    return lines.map((line) => {
        const row: string[] = [];
        let current = "";
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (inQuotes) {
                if (char === '"' && line[i + 1] === '"') {
                    current += '"';
                    i++;
                } else if (char === '"') {
                    inQuotes = false;
                } else {
                    current += char;
                }
            } else {
                if (char === '"') {
                    inQuotes = true;
                } else if (char === ",") {
                    row.push(current.trim());
                    current = "";
                } else {
                    current += char;
                }
            }
        }
        row.push(current.trim());
        return row;
    });
}

function normalizeKey(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function suggestMapping(csvHeaders: string[]): Partial<Record<ImportableStudentField, string>> {
    const byNormalized = new Map<string, string>();
    csvHeaders.forEach((header) => byNormalized.set(normalizeKey(header), header));

    const aliases: Record<ImportableStudentField, string[]> = {
        rollNumber: ["rollnumber", "rollno", "roll", "id"],
        name: ["name", "studentname", "fullname"],
        passingOutYear: ["passingoutyear", "passoutyear", "graduationyear", "year"],
        branch: ["branch", "department", "dept", "stream"],
        gender: ["gender", "sex"],
        cgpa: ["cgpa", "gpa"],
        backlogs: ["backlogs", "backlog", "arrears"],
        mobile: ["mobile", "phone", "phonenumber", "contact"],
        email: ["email", "mail", "emailaddress"],
        placementOpted: ["placementopted", "placement", "opted"],
        eligibilityStatus: ["eligibilitystatus", "eligibility", "eligible"],
        attendance: ["attendance", "attendancepercent", "attendancepercentage"],
    };

    const mapping: Partial<Record<ImportableStudentField, string>> = {};
    for (const field of IMPORTABLE_STUDENT_FIELDS) {
        for (const alias of aliases[field]) {
            const matched = byNormalized.get(alias);
            if (matched) {
                mapping[field] = matched;
                break;
            }
        }
    }

    return mapping;
}

export function castStudentFieldValue(field: ImportableStudentField, raw: string): unknown {
    const value = raw.trim();
    if (!value) return undefined;

    switch (field) {
        case "passingOutYear":
        case "backlogs": {
            const parsed = parseInt(value, 10);
            return Number.isNaN(parsed) ? value : parsed;
        }
        case "cgpa":
        case "attendance": {
            const parsed = parseFloat(value);
            return Number.isNaN(parsed) ? value : parsed;
        }
        case "placementOpted":
            return ["true", "1", "yes", "y"].includes(value.toLowerCase());
        case "branch": {
            const normalized = value.toUpperCase().replace(/\s+/g, "");
            if (normalized === "AI&DS" || normalized === "AIDS" || normalized === "AI/DS") {
                return "AI/DS";
            }
            if (normalized === "CSE") return "CSE";
            if (normalized === "ECE") return "ECE";
            return value;
        }
        default:
            return value;
    }
}

export function parseMapping(raw: unknown): Partial<Record<ImportableStudentField, string>> {
    if (!raw || typeof raw !== "string") {
        throw new Error("Missing mapping");
    }

    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        throw new Error("Mapping must be valid JSON");
    }

    if (!parsed || typeof parsed !== "object") {
        throw new Error("Mapping payload is invalid");
    }

    const mapping: Partial<Record<ImportableStudentField, string>> = {};
    for (const field of IMPORTABLE_STUDENT_FIELDS) {
        const maybeValue = (parsed as Record<string, unknown>)[field];
        if (typeof maybeValue === "string" && maybeValue.trim()) {
            mapping[field] = maybeValue.trim();
        }
    }

    return mapping;
}

export function toSafeMessage(error: unknown): string {
    return safeErrorMessage(error);
}
