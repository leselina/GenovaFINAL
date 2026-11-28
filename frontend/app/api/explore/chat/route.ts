
import { NextRequest, NextResponse } from "next/server";
import { proxyChat } from "../../../../lib/backend";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (
      !body.vep_data ||
      !body.clinvar_data ||
      !Array.isArray(body.conversation)
    ) {
      return NextResponse.json(
        { detail: "Variant data and conversation are required." },
        { status: 400 }
      );
    }

    return proxyChat(
      body.vep_data,
      body.clinvar_data,
      body.conversation
    );
  } catch {
    return NextResponse.json(
      { detail: "Invalid chat request." },
      { status: 400 }
    );
  }
}
