// src/app/api/companies/sync/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import EOI from "@/models/EOI";
import Drive from "@/models/Drive";
import Company from "@/models/Company";

export async function POST() {
  return NextResponse.json({
    success: true,
    message: "Sync not required: companies are created at EOI time.",
  });
}
