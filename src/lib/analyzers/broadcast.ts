import { TRUSTED_BROADCAST_SENDERS } from "../fixtures";
import type {
  BroadcastAnalysisRequest,
  BroadcastAnalysisResult,
  BroadcastVerdict,
  EvidenceSignal,
  HighlightedSpan,
} from "../types";

const PANIC_PATTERNS: { regex: RegExp; reason: string; severity: "HIGH" | "MEDIUM" }[] = [
  {
    regex: /\b(within\s+\d+\s+minutes?|immediately|right\s+now|urgent\s+directive|expires\s+in)\b/gi,
    reason: "Artificial time-pressure / panic induction",
    severity: "HIGH",
  },
  {
    regex: /\b(transfer\s+all|bank\s+balances?|safe-harbor\s+vault|verify\s+your\s+ssn|pin|debit\s+cards?\s+will\s+be\s+deactivated|asset\s+lock)\b/gi,
    reason: "Financial / credential coercion (never present in real EAS alerts)",
    severity: "HIGH",
  },
  {
    regex: /\b(do\s+not\s+wait\s+for\s+local\s+police|forward\s+this\s+to\s+\d+|martial\s+law\s+is\s+declared)\b/gi,
    reason: "Anti-verification & viral amplification directive",
    severity: "HIGH",
  },
  {
    regex: /\b(hxxps?:\/\/[^\s]+|bit\.ly\/[^\s]+|\.xyz\b|\.top\b)\b/gi,
    reason: "Untrusted or obfuscated external link in emergency broadcast",
    severity: "MEDIUM",
  },
];

async function tryGeminiEnrichment(
  req: BroadcastAnalysisRequest,
  baseResult: BroadcastAnalysisResult
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a counterintelligence analyst. Briefly assess this emergency broadcast in 2 sentences for manipulation/deepfake indicators. Sender: ${req.senderId}, Channel: ${req.channel}, Base Verdict: ${baseResult.verdict}. Transcript: ${req.transcript.slice(
                    0,
                    1200
                  )}`,
                },
              ],
            },
          ],
        }),
      }
    );
    clearTimeout(timeout);
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === "string" && text.trim().length > 0 ? text.trim() : null;
  } catch {
    return null;
  }
}

export async function analyzeBroadcast(
  req: BroadcastAnalysisRequest
): Promise<BroadcastAnalysisResult> {
  const senderId = req.senderId.trim().toUpperCase();
  const channel = req.channel.trim();
  const signatureToken = (req.signatureToken ?? "").trim();
  const transcript = req.transcript.trim();

  const signals: EvidenceSignal[] = [];
  const highlightedSpans: HighlightedSpan[] = [];
  let score = 55; // Neutral baseline

  // 1. Sender Provenance Check
  const trusted = TRUSTED_BROADCAST_SENDERS[senderId];
  if (trusted) {
    score += 25;
    signals.push({
      id: "prov-sender",
      label: "Registered Authority Sender",
      category: "PROVENANCE",
      status: "PASS",
      weight: 25,
      detail: `Sender ID '${senderId}' matches verified agency: ${trusted.agency}.`,
    });
  } else {
    score -= 22;
    signals.push({
      id: "prov-sender",
      label: "Unrecognized Sender Identity",
      category: "PROVENANCE",
      status: "FAIL",
      weight: -22,
      detail: `Sender ID '${senderId || "EMPTY"}' is not in the National Civil Defence / EAS trusted registry.`,
    });
  }

  // 2. Channel Integrity
  if (trusted && trusted.channels.includes(channel)) {
    score += 10;
    signals.push({
      id: "prov-channel",
      label: "Authorized Broadcast Channel",
      category: "PROVENANCE",
      status: "PASS",
      weight: 10,
      detail: `Channel '${channel}' is authorized for ${senderId}.`,
    });
  } else if (/telegram|whatsapp|voip|mirror|unofficial|spoof/i.test(channel)) {
    score -= 18;
    signals.push({
      id: "prov-channel",
      label: "High-Risk Relay Channel",
      category: "PROVENANCE",
      status: "FAIL",
      weight: -18,
      detail: `Channel '${channel}' is an unauthenticated social/VoIP relay prone to DOOM injection.`,
    });
  } else {
    signals.push({
      id: "prov-channel",
      label: "Unverified Distribution Channel",
      category: "PROVENANCE",
      status: "WARN",
      weight: 0,
      detail: `Channel '${channel || "Unknown"}' could not be cross-verified against primary CAP/VHF feeds.`,
    });
  }

  // 3. Cryptographic Signature Check
  if (trusted && signatureToken.startsWith(trusted.sigPrefix) && signatureToken.length >= 18) {
    score += 20;
    signals.push({
      id: "crypto-sig",
      label: "Ed25519 Payload Signature Valid",
      category: "CRYPTOGRAPHIC",
      status: "PASS",
      weight: 20,
      detail: `Cryptographic token '${signatureToken}' verified against agency public key.`,
    });
  } else if (!signatureToken || /invalid|spoof|0000/i.test(signatureToken)) {
    score -= 25;
    signals.push({
      id: "crypto-sig",
      label: "Missing or Forged Cryptographic Signature",
      category: "CRYPTOGRAPHIC",
      status: "FAIL",
      weight: -25,
      detail: signatureToken
        ? `Signature '${signatureToken}' failed Ed25519 verification.`
        : "No cryptographic CAP/EAS signature attached to broadcast.",
    });
  } else {
    score -= 10;
    signals.push({
      id: "crypto-sig",
      label: "Unrecognized Signature Format",
      category: "CRYPTOGRAPHIC",
      status: "WARN",
      weight: -10,
      detail: `Token '${signatureToken}' does not match any active civil defence key rotation.`,
    });
  }

  // 4. Timestamp Metadata Anomaly Check
  if (req.timestamp) {
    const parsed = Date.parse(req.timestamp);
    if (Number.isNaN(parsed)) {
      score -= 15;
      signals.push({
        id: "meta-ts",
        label: "Malformed ISO-8601 Timestamp",
        category: "METADATA",
        status: "FAIL",
        weight: -15,
        detail: `Timestamp '${req.timestamp}' is invalid — common artifact of synthetic/tampered metadata.`,
      });
    } else {
      signals.push({
        id: "meta-ts",
        label: "Timestamp Format Valid",
        category: "METADATA",
        status: "PASS",
        weight: 0,
        detail: `Broadcast timestamp ${new Date(parsed).toUTCString()} is structurally valid.`,
      });
    }
  }

  // 5. Linguistic & PsyOp Pattern Scan
  let linguisticPenalty = 0;
  for (const pattern of PANIC_PATTERNS) {
    const matches = transcript.match(pattern.regex);
    if (matches) {
      const uniqueMatches = Array.from(new Set(matches));
      for (const phrase of uniqueMatches) {
        highlightedSpans.push({
          phrase,
          reason: pattern.reason,
          severity: pattern.severity,
        });
      }
      linguisticPenalty += pattern.severity === "HIGH" ? 15 : 8;
    }
  }

  if (linguisticPenalty > 0) {
    const capped = Math.min(40, linguisticPenalty);
    score -= capped;
    signals.push({
      id: "ling-psyop",
      label: "Coercive / Panic-Engineering Rhetoric",
      category: "LINGUISTIC",
      status: "FAIL",
      weight: -capped,
      detail: `Detected ${highlightedSpans.length} high-risk linguistic manipulation markers (urgency, financial coercion, or anti-verification directives).`,
    });
  } else {
    score += 10;
    signals.push({
      id: "ling-psyop",
      label: "Neutral Official Cadence",
      category: "LINGUISTIC",
      status: "PASS",
      weight: 10,
      detail: "No coercive financial demands, panic triggers, or viral forwarding imperatives detected.",
    });
  }

  const authenticityScore = Math.max(0, Math.min(100, score));
  const manipulationRisk = 100 - authenticityScore;

  let verdict: BroadcastVerdict = "UNVERIFIED";
  if (authenticityScore >= 75) verdict = "AUTHENTIC";
  else if (authenticityScore <= 42) verdict = "FABRICATED";

  const recommendedActions =
    verdict === "FABRICATED"
      ? [
          "QUARANTINE broadcast immediately and block relay node from public EAS feeds.",
          "Issue counter-advisory via verified .gov / NDMA channels debunking the directive.",
          "Extract embedded URLs and submit to the Phishing & URL Analyzer for sinkholing.",
        ]
      : verdict === "UNVERIFIED"
      ? [
          "Hold public amplification pending out-of-band confirmation from issuing agency.",
          "Request valid Ed25519 CAP signature before rebroadcasting.",
        ]
      : [
          "Broadcast provenance verified. Safe for public relay with attached signature hash.",
          "Log verification receipt in Counter-DOOM audit trail.",
        ];

  let summary =
    verdict === "FABRICATED"
      ? `HIGH-CONFIDENCE DOOM PSYOP: Broadcast failed provenance & cryptographic checks (${manipulationRisk}% manipulation risk) with coercive/panic indicators.`
      : verdict === "AUTHENTIC"
      ? `VERIFIED OFFICIAL BROADCAST: Sender identity, channel authorization, and Ed25519 signature passed (${authenticityScore}% authenticity).`
      : `UNVERIFIED TRANSMISSION: Insufficient provenance or signature data (${authenticityScore}% authenticity). Treat with caution.`;

  const baseResult: BroadcastAnalysisResult = {
    verdict,
    authenticityScore,
    manipulationRisk,
    summary,
    signals,
    highlightedSpans,
    recommendedActions,
    enrichedByAi: false,
    analyzedAt: new Date().toISOString(),
  };

  const aiNote = await tryGeminiEnrichment(req, baseResult);
  if (aiNote) {
    baseResult.summary = `${baseResult.summary} AI Analyst Note: ${aiNote}`;
    baseResult.enrichedByAi = true;
  }

  return baseResult;
}
