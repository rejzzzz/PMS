import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import EOI from "@/models/EOI";
import Drive from "@/models/Drive";
import Company from "@/models/Company";
import { requireAdmin } from "@/lib/apiAuth";

export async function POST() {
    try {
        const auth = await requireAdmin();
        if (auth.error) return auth.error;

        await dbConnect();

        // Step 1: Fetch all EOIs loosely to get unmapped fields before the mongoose schema drops them entirely.
        const eois = await EOI.find({}).lean();

        for (const eoi of eois) {
            // Find the associated drive
            const drive = await Drive.findById(eoi.drive).lean();
            if (!drive) continue;

            const companyName = (drive as any).companyName;
            if (!companyName) continue;

            // Search for existing Company
            let company = await Company.findOne({ name: companyName });

            if (!company) {
                // Generate new Company pulling data from EOI redundantly stored fields
                company = new Company({
                    name: companyName,
                    website: (eoi as any).website,
                    linkedinUrl: (eoi as any).linkedinUrl,
                    address: (eoi as any).companyAddress,
                    description: (eoi as any).aboutCompany,
                });
                await company.save();
            }

            // Step 2: Ensure Drive reference to Company._id is valid. 
            // In the lean drive, we update Drive collection directly 
            await Drive.findByIdAndUpdate(drive._id, {
                $set: { company: company._id }
            });
        }

        // Step 3: Run a $unset operation over EOI safely
        await EOI.collection.updateMany({}, {
            $unset: {
                companyAddress: 1,
                website: 1,
                linkedinUrl: 1,
                aboutCompany: 1
            }
        });

        // Step 4: Run a $unset operation over Drive
        await Drive.collection.updateMany({}, {
            $unset: {
                companyName: 1
            }
        });

        return NextResponse.json(
            { success: true, message: "Migration completed successfully" },
            { status: 200 }
        );

    } catch (error) {
        console.error("Migration failed:", error);
        return NextResponse.json(
            { success: false, message: "Migration failed", error: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        );
    }
}
