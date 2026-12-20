export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";

export type ThreatCategory =
  | "DEEPFAKE_BROADCAST"
  | "PHISHING_CAMPAIGN"
  | "CREDENTIAL_BREACH"
  | "IMPERSONATION"
  | "INTRUSION_ATTEMPT";

export type IncidentStatus = "ACTIVE" | "INVESTIGATING" | "QUARANTINED" | "RESOLVED";

export interface ThreatEvent {
  id: string;
  timestamp: string;
  title: string;
  category: ThreatCategory;
  severity: Severity;
  sector: string;
  sourceIpOrNode: string;
  target: string;
  confidence: number;
  status: IncidentStatus;
  summary: string;
}

export interface EvidenceSignal {
  id: string;
  label: string;
  category: "PROVENANCE" | "LINGUISTIC" | "METADATA" | "CRYPTOGRAPHIC" | "HEURISTIC";
  status: "PASS" | "WARN" | "FAIL";
  weight: number;
  detail: string;
}

export interface HighlightedSpan {
  phrase: string;
  reason: string;
  severity: "HIGH" | "MEDIUM";
}

export type BroadcastVerdict = "AUTHENTIC" | "UNVERIFIED" | "FABRICATED";

export interface BroadcastAnalysisRequest {
  senderId: string;
  channel: string;
  signatureToken?: string;
  timestamp?: string;
  transcript: string;
}

export interface BroadcastAnalysisResult {
  verdict: BroadcastVerdict;
  authenticityScore: number; // 0 (fabricated) to 100 (authentic)
  manipulationRisk: number; // 0 to 100
  summary: string;
  signals: EvidenceSignal[];
  highlightedSpans: HighlightedSpan[];
  recommendedActions: string[];
  enrichedByAi: boolean;
  analyzedAt: string;
}

export interface RedirectHop {
  step: number;
  defangedUrl: string;
  statusCode: number;
  serverHeader: string;
  asn: string;
  anomaly?: string;
}

export interface UrlAnalysisRequest {
  url: string;
  messageContext?: string;
}

export type UrlVerdict = "SAFE" | "SUSPICIOUS" | "MALICIOUS";

export interface UrlAnalysisResult {
  verdict: UrlVerdict;
  riskScore: number; // 0 (safe) to 100 (malicious)
  defangedUrl: string;
  normalizedHost: string;
  signals: EvidenceSignal[];
  redirectChain: RedirectHop[];
  messageSignals: EvidenceSignal[];
  remediation: string[];
  enrichedByIntel: boolean;
  analyzedAt: string;
}

export interface BreachRecord {
  id: string;
  breachName: string;
  breachDate: string;
  severity: Severity;
  exposedFields: string[];
  maskedSample: string;
  attribution: string;
  verified: boolean;
}

export interface ImpersonationAccount {
  id: string;
  platform: string;
  handle: string;
  displayName: string;
  similarityScore: number;
  createdAt: string;
  riskLevel: Severity;
  indicators: string[];
  status: "ACTIVE_IMPERSONATOR" | "TAKEDOWN_REQUESTED" | "SUSPENDED";
}

export interface BreachSearchResult {
  query: string;
  queryType: "EMAIL" | "DOMAIN" | "HANDLE";
  exposureScore: number; // 0 to 100
  riskLevel: Severity;
  breaches: BreachRecord[];
  impersonators: ImpersonationAccount[];
  remediationPlaybook: {
    id: string;
    title: string;
    priority: "IMMEDIATE" | "HIGH" | "RECOMMENDED";
    description: string;
  }[];
  analyzedAt: string;
}
