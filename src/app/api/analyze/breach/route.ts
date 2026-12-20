import { NextRequest, NextResponse } from "next/server";
import { analyzeBreachAndImpersonation } from "@/lib/analyzers/breach";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = typeof body?.query === "string" ? body.query.trim() : "";

    if (!query || query.length < 3 || query.length > 256) {
      return NextResponse.json(
        { error: "Identifier (email, domain, or handle) must be 3 to 256 characters." },
        { status: 400 }
      );
    }

    const result = analyzeBreachAndImpersonation(query);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
