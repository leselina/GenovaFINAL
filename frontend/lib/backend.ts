
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { NextResponse } from "next/server";
import { serviceUnavailable } from "./explorer";

function getBackendUrl() {
  if (process.env.BACKEND_URL) return process.env.BACKEND_URL;

  try {
    const rootEnv = readFileSync(
      resolve(process.cwd(), "..", ".env"),
      "utf-8"
    );
    return parseEnv(rootEnv).BACKEND_URL || "http://127.0.0.1:8000";
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return "http://127.0.0.1:8000";
  }
}

export async function proxyExplorerRequest(
  path: "/api/explore" | "/api/explore/glossary",
  params: URLSearchParams
) {
  try {
    const url = new URL(path, getBackendUrl());
    url.search = params.toString();

    const upstream = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });

    return NextResponse.json(await upstream.json(), {
      status: upstream.status,
    });
  } catch {
    return NextResponse.json(
      { detail: serviceUnavailable },
      { status: 503 }
    );
  }
}

export async function proxyVcfUpload(file: File) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const url = new URL("/api/upload-vcf", getBackendUrl());

    const upstream = await fetch(url, {
      method: "POST",
      body: formData,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });

    return NextResponse.json(await upstream.json(), {
      status: upstream.status,
    });
  } catch {
    return NextResponse.json(
      { detail: "The analysis server is unavailable." },
      { status: 503 }
    );
  }
}


export async function proxyChat(
  vep_data: Record<string, unknown>,
  clinvar_data: Record<string, unknown>,
  conversation: { role: "user" | "assistant"; content: string }[]
) {
  try {
    const url = new URL("/api/chat", getBackendUrl());

    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        vep_data,
        clinvar_data,
        conversation,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(210_000),
    });

    return NextResponse.json(await upstream.json(), {
      status: upstream.status,
    });
  } catch {
    return NextResponse.json(
      { detail: "The Genova chat service is unavailable." },
      { status: 503 }
    );
  }
}

export async function proxyInterpretation(
  vep_data: Record<string, unknown>,
  clinvar_data: Record<string, unknown>
) {
  try {
    const url = new URL("/api/interpret", getBackendUrl());

    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        vep_data,
        clinvar_data,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(210_000),
    });

    return NextResponse.json(await upstream.json(), {
      status: upstream.status,
    });
  } catch {
    return NextResponse.json(
      { detail: "The AI interpretation service is unavailable." },
      { status: 503 }
    );
  }
}
