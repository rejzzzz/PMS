// src/app/api/companies/sync/route.js
import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({
    success: true,
    message: "Sync not required: companies are created at EOI time.",
  });
}
