import { NextRequest, NextResponse } from "next/server";
import { analyzeBroadcast } from "@/lib/analyzers/broadcast";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const transcript = typeof body?.transcript === "string" ? body.transcript.trim() : "";
    const senderId = typeof body?.senderId === "string" ? body.senderId.trim() : "";
    const channel = typeof body?.channel === "string" ? body.channel.trim() : "";
    const signatureToken =
      typeof body?.signatureToken === "string" ? body.signatureToken.trim() : "";
    const timestamp = typeof body?.timestamp === "string" ? body.timestamp.trim() : undefined;

    if (!transcript || transcript.length < 10 || transcript.length > 5000) {
      return NextResponse.json(
        { error: "Broadcast transcript must be between 10 and 5000 characters." },
        { status: 400 }
      );
    }

    const result = await analyzeBroadcast({
      senderId: senderId.slice(0, 120),
      channel: channel.slice(0, 120),
      signatureToken: signatureToken.slice(0, 160),
      timestamp: timestamp?.slice(0, 64),
      transcript,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
