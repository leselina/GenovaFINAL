
import { NextRequest, NextResponse } from "next/server";
import { proxyVcfUpload } from "../../../../lib/backend";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { detail: "No file provided." },
      { status: 400 }
    );
  }

  return proxyVcfUpload(file);
}
