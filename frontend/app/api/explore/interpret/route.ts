import { NextRequest, NextResponse } from "next/server";
import { proxyInterpretation } from "../../../../lib/backend";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.vep_data || !body.clinvar_data) {
      return NextResponse.json(
        { detail: "VEP and ClinVar data are required." },
        { status: 400 }
      );
    }

    return proxyInterpretation(
      body.vep_data,
      body.clinvar_data
    );
  } catch {
    return NextResponse.json(
      { detail: "Invalid interpretation request." },
      { status: 400 }
    );
  }
}