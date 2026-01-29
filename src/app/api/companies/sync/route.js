// src/app/api/companies/sync/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import EOI from "@/models/EOI";
import Company from "@/models/Company";

export async function POST() {
  try {
    await dbConnect();
    
    // Get all EOIs
    const eois = await EOI.find({});
    console.log(`Found ${eois.length} EOIs for company sync`);
    
    // Extract unique company data
    const companyMap = new Map();
    
    for (const eoi of eois) {
      if (!eoi.companyName) continue;
      
      companyMap.set(eoi.companyName, {
        name: eoi.companyName,
        website: eoi.website || "",
        linkedinUrl: eoi.linkedinUrl || "",
        address: eoi.companyAddress || "",
        description: eoi.aboutCompany || "",
      });
    }
    
    // Convert map to array
    const companies = Array.from(companyMap.values());
    console.log(`Extracted ${companies.length} unique companies`);
    
    // Insert/update companies
    let updatedCount = 0;
    
    for (const company of companies) {
      const result = await Company.findOneAndUpdate(
        { name: company.name },
        { $set: company },
        { upsert: true, new: true }
      );
      console.log(`Updated/created company: ${company.name}`);
      updatedCount++;
    }
    
    return NextResponse.json({
      success: true,
      message: `Successfully synced ${updatedCount} companies from existing EOIs`,
    });
  } catch (error) {
    console.error("Error syncing companies:", error);
    return NextResponse.json(
      { success: false, message: "Error syncing companies", error: error.message },
      { status: 500 }
    );
  }
}
