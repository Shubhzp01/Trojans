import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "operational",
    platform: "AEGIS-9 Counter-DOOM Cyber Defence Suite",
    mode: process.env.GEMINI_API_KEY ? "hybrid-ai-deterministic" : "deterministic-offline-safe",
    timestamp: new Date().toISOString(),
  });
}
