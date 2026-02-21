import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect"; // Assuming dbConnect is in src/lib
import Student from "@/models/Student"; // Assuming Student model is in src/models
import { google } from "googleapis"; // Import googleapis

// --- Google Sheets Configuration ---
const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];
const SHEET_ID = process.env.GOOGLE_SHEET_ID;
// IMPORTANT: Adjust 'Sheet1' to your actual sheet name (e.g., 'Running Master Data')
const SHEET_NAME = "Running Master Data ( Current Placement Year 2026)"; // Make sure this matches your actual sheet name
const READ_RANGE = `${SHEET_NAME}!B:I`; // Range to read for finding existing students (Roll Number, Email)
const WRITE_RANGE = `${SHEET_NAME}!A:X`; // Range covering all columns for writing/appending (A to X based on your list)

async function getGoogleSheetsClient() {
    const client_email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const private_key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");

    if (!client_email || !private_key || !SHEET_ID) {
        console.error("Missing Google Sheets environment variables");
        throw new Error("Google Sheets configuration is incomplete.");
    }

    const auth = new google.auth.GoogleAuth({
        credentials: { client_email, private_key },
        scopes: SCOPES,
    });

    const client = await auth.getClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return google.sheets({ version: "v4", auth: client as any });
}

// Function to find a student row by Roll Number (column B) or Email (column I)
async function findStudentRowIndex(sheets, rollNumber, email) {
    try {
        console.log(`Searching Sheet for Roll: ${rollNumber}, Email: ${email}`);
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SHEET_ID,
            range: READ_RANGE, // Read Roll Number and Email columns
        });
        const rows = response.data.values;
        if (rows && rows.length > 0) {
            // Start from 1 because sheet rows are 1-indexed, 0 is header usually
            for (let i = 1; i < rows.length; i++) {
                // Check if row exists and has enough columns before accessing indices
                if (rows[i] && rows[i].length > 7) {
                    const rowRollNumber = rows[i][0]; // Column B (index 0 in B:I range)
                    const rowEmail = rows[i][7]; // Column I (index 7 in B:I range)
                    if (rowRollNumber === rollNumber || rowEmail === email) {
                        console.log(`Found match at row index: ${i + 1}`);
                        return i + 1; // Return the 1-based row index in the sheet
                    }
                } else {
                    // console.log(`Skipping incomplete row at index ${i+1}`);
                }
            }
        }
        console.log("Student not found in Sheet.");
        return -1; // Not found
    } catch (err) {
        console.error("Error finding student in Google Sheet:", err.message);
        // Check for specific error types if needed, e.g., permission errors
        if (err.code === 403) {
            console.error(
                "Permission denied. Ensure the service account has editor access to the sheet."
            );
        }
        return -1; // Indicate error or not found
    }
}

// Function to update a specific row in Google Sheets
async function updateSheetRow(sheets, rowIndex, data) {
    try {
        // Calculate the end column letter based on the length of the data array
        const endColumnLetter = String.fromCharCode(64 + data.length); // A=1, B=2, ..., X=24
        const range = `${SHEET_NAME}!A${rowIndex}:${endColumnLetter}${rowIndex}`; // e.g., Sheet1!A5:X5
        console.log(`Updating Sheet range: ${range}`);
        const response = await sheets.spreadsheets.values.update({
            spreadsheetId: SHEET_ID,
            range: range,
            valueInputOption: "USER_ENTERED",
            resource: {
                values: [data], // Data must be an array within an array
            },
        });
        console.log("Updated Google Sheet row:", response.data.updatedRange);
        return response.data;
    } catch (err) {
        console.error(
            `Error updating Google Sheet row ${rowIndex}:`,
            err.message
        );
        // Consider how to handle update errors, maybe retry or log persistently
        throw err; // Re-throw to be caught by the main POST handler if needed
    }
}

// Function to append a row to Google Sheets
async function appendToSheet(sheets, data) {
    try {
        console.log("Appending new row to Sheet...");
        const response = await sheets.spreadsheets.values.append({
            spreadsheetId: SHEET_ID,
            range: WRITE_RANGE, // Append within the defined write range (e.g., A:X)
            valueInputOption: "USER_ENTERED",
            insertDataOption: "INSERT_ROWS", // Inserts a new row
            resource: {
                values: [data], // Data must be an array within an array
            },
        });
        console.log(
            "Appended to Google Sheet:",
            response.data.updates.updatedRange
        );
        return response.data;
    } catch (err) {
        console.error("Error appending to Google Sheet:", err.message);
        // Consider how to handle append errors
        throw err; // Re-throw to be caught by the main POST handler if needed
    }
}

// Function to delete a row from Google Sheet
async function deleteSheetRow(sheets, rowIndex) {
    try {
        console.log(`Deleting row ${rowIndex} in Google Sheet...`);

        // First, get information about the spreadsheet to find the correct sheetId
        const spreadsheetInfo = await sheets.spreadsheets.get({
            spreadsheetId: SHEET_ID,
        });

        // Find the sheet with matching name
        const targetSheet = spreadsheetInfo.data.sheets.find(
            (sheet) => sheet.properties.title === SHEET_NAME
        );

        if (!targetSheet) {
            throw new Error(`Sheet "${SHEET_NAME}" not found in spreadsheet`);
        }

        // Get the numeric sheetId (different from spreadsheetId)
        const sheetId = targetSheet.properties.sheetId;
        console.log(`Found sheet "${SHEET_NAME}" with ID: ${sheetId}`);

        // Now use the correct sheetId in the delete request
        const response = await sheets.spreadsheets.batchUpdate({
            spreadsheetId: SHEET_ID,
            resource: {
                requests: [
                    {
                        deleteDimension: {
                            range: {
                                sheetId: sheetId, // Use the numeric sheetId, not the spreadsheetId
                                dimension: "ROWS",
                                startIndex: rowIndex - 1, // 0-based index
                                endIndex: rowIndex, // exclusive end index
                            },
                        },
                    },
                ],
            },
        });

        console.log("Successfully deleted row from Google Sheet:", rowIndex);
        return response.data;
    } catch (err) {
        console.error(
            `Error deleting Google Sheet row ${rowIndex}:`,
            err.message
        );
        throw err;
    }
}

// --- End Google Sheets Helper Functions ---

// --- GET Handler ---
export async function GET(request: NextRequest) {
    try {
        await dbConnect(); // Ensure database connection
        console.log("GET /api/students: Fetching students from DB...");
        // Fetch students and sort by rollNumber, for example
        const students = await Student.find({}).sort({ rollNumber: 1 });
        console.log(`GET /api/students: Found ${students.length} students.`);
        const response = NextResponse.json({ success: true, data: students });
        response.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
        return response;
    } catch (error) {
        console.error("Error fetching students:", error);
        return NextResponse.json(
            { success: false, message: "Internal Server Error" },
            { status: 500 }
        );
    }
}
// --- END GET Handler ---

// --- POST HANDLER ---
// src/app/api/students/route.js
// Make sure Google Sheets API is properly configured

export async function POST(request: NextRequest) {
    let savedStudent = null;
    try {
        await dbConnect();
        const body = await request.json();

        // --- Field Validation ---
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const errors: any = {};

        // Custom validation for specific fields
        if (body.rollNumber && !/^S\d+$/.test(body.rollNumber)) {
            errors.rollNumber =
                "Roll Number must start with 'S' followed by digits";
        }

        if (body.email && !body.email.endsWith("@iiits.in")) {
            errors.email = "Email must end with @iiits.in";
        }

        // Return validation errors if any
        if (Object.keys(errors).length > 0) {
            return NextResponse.json(
                { success: false, message: "Validation Error", errors: errors },
                { status: 400 }
            );
        }

        // --- Check MongoDB for existing student ---
        let existingStudent = await Student.findOne({
            $or: [{ rollNumber: body.rollNumber }, { email: body.email }],
        });

        if (existingStudent) {
            // Update existing student with new data
            Object.assign(existingStudent, body);
            savedStudent = await existingStudent.save();
        } else {
            // Create new student
            const newStudent = new Student(body);
            savedStudent = await newStudent.save();
        }

        // --- Update Google Sheets ---
        try {
            const sheets = await getGoogleSheetsClient();

            // Log debugging info
            console.log("Getting Google Sheets client successful");

            // Prepare sheet row data
            const sheetRow = [
                "", // A - SNo (Leave blank)
                savedStudent.rollNumber || "",
                savedStudent.name || "",
                savedStudent.branch || "",
                savedStudent.gender || "",
                savedStudent.cgpa !== undefined ? savedStudent.cgpa : "",
                savedStudent.backlogs !== undefined ? savedStudent.backlogs : 0,
                savedStudent.mobile || "",
                savedStudent.email || "",
                savedStudent.placementOpted === true ? "Yes" : "No",
                savedStudent.petT1 || "",
                savedStudent.eligibility || "",
                savedStudent.eligibilityStatus || "",
                savedStudent.attendance !== undefined
                    ? savedStudent.attendance
                    : "",
                savedStudent.slpOnly === true ? "Yes" : "No",
                savedStudent.onOff || "",
                savedStudent.stipend || "",
                savedStudent.slpFte === true ? "Yes" : "No",
                savedStudent.fteOnly === true ? "Yes" : "No",
                savedStudent.ctc || "",
                savedStudent.placed === true ? "Yes" : "No",
                savedStudent.offer2 === true ? "Yes" : "No",
                savedStudent.slpNoc === true ? "Yes" : "No",
                savedStudent.ctc2 || "",
            ];

            console.log("Prepared sheet row data:", sheetRow);

            // Find existing row in Sheet
            const rowIndex = await findStudentRowIndex(
                sheets,
                savedStudent.rollNumber,
                savedStudent.email
            );
            console.log(`Row index found: ${rowIndex}`);

            if (rowIndex > 0) {
                // Update existing row
                console.log(`Updating existing row ${rowIndex}`);
                await updateSheetRow(sheets, rowIndex, sheetRow);
            } else {
                // Append new row
                console.log("Appending new row to sheet");
                await appendToSheet(sheets, sheetRow);
            }

            console.log("Google Sheets operation completed successfully");
        } catch (sheetError) {
            console.error("Google Sheets operation failed:", sheetError);
            // Log more detailed error info
            console.error(
                "Error details:",
                JSON.stringify(sheetError, null, 2)
            );
        }

        return NextResponse.json(
            {
                success: true,
                data: savedStudent,
                message: "Student successfully saved to database",
            },
            { status: existingStudent ? 200 : 201 }
        );
    } catch (error) {
        console.error("Error in POST /api/students:", error);

        // Handle MongoDB validation errors
        if (error.name === "ValidationError") {
            const errors = {};

            // Format mongoose validation errors for the frontend
            for (let field in error.errors) {
                errors[field] = error.errors[field].message;
            }

            return NextResponse.json(
                { success: false, message: "Validation Error", errors: errors },
                { status: 400 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Internal Server Error",
                error: error.message,
            },
            { status: 500 }
        );
    }
}

// --- DELETE Handler ---
export async function DELETE(request: NextRequest) {
    try {
        await dbConnect();

        // Get roll number and email from URL params
        const url = new URL(request.url);
        const rollNumber = url.searchParams.get("rollNumber");
        const email = url.searchParams.get("email");

        if (!rollNumber && !email) {
            return NextResponse.json(
                { success: false, message: "Roll number or email is required" },
                { status: 400 }
            );
        }

        // Create query from provided parameters
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const query: any = {};
        if (rollNumber) query.rollNumber = rollNumber;
        if (email) query.email = email;

        // Find and delete the student
        const deletedStudent = await Student.findOneAndDelete(query);

        if (!deletedStudent) {
            return NextResponse.json(
                { success: false, message: "Student not found" },
                { status: 404 }
            );
        }

        // Delete from Google Sheets
        let sheetUpdateStatus = "Not attempted";
        try {
            const sheets = await getGoogleSheetsClient();

            // Find the student's row in the sheet
            const rowIndex = await findStudentRowIndex(
                sheets,
                deletedStudent.rollNumber,
                deletedStudent.email
            );

            if (rowIndex > 0) {
                // Actually delete the row
                await deleteSheetRow(sheets, rowIndex);
                sheetUpdateStatus = "Success";
            } else {
                sheetUpdateStatus = "Row not found in sheet";
            }
        } catch (sheetError) {
            console.error("Google Sheets deletion failed:", sheetError);
            sheetUpdateStatus = `Failed: ${sheetError.message}`;
        }

        return NextResponse.json({
            success: true,
            message: "Student successfully deleted",
            data: deletedStudent,
            sheetUpdateStatus: sheetUpdateStatus,
        });
    } catch (error) {
        console.error("Error in DELETE /api/students:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Internal Server Error",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
