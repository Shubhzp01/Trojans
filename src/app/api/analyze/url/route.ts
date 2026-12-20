import { NextRequest, NextResponse } from "next/server";
import { analyzeUrl } from "@/lib/analyzers/url";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const url = typeof body?.url === "string" ? body.url.trim() : "";
    const messageContext =
      typeof body?.messageContext === "string" ? body.messageContext.trim() : "";

    if (!url || url.length < 4 || url.length > 2048) {
      return NextResponse.json(
        { error: "URL must be between 4 and 2048 characters." },
        { status: 400 }
      );
    }

    const result = await analyzeUrl({
      url,
      messageContext: messageContext.slice(0, 3000),
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
