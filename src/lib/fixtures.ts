import type {
  BroadcastAnalysisRequest,
  ThreatEvent,
  UrlAnalysisRequest,
} from "./types";

export const INITIAL_THREAT_EVENTS: ThreatEvent[] = [
  {
    id: "INC-9041",
    timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    title: "Spoofed Civil Defense Evacuation Broadcast",
    category: "DEEPFAKE_BROADCAST",
    severity: "CRITICAL",
    sector: "Public Emergency Comms",
    sourceIpOrNode: "relay-node-77.doom-mesh.net",
    target: "Metro Sector 4 EAS Feed",
    confidence: 96,
    status: "ACTIVE",
    summary:
      "Unauthorized emergency alert ordering immediate grid abandonment; invalid Ed25519 signature and synthetic urgency cadence.",
  },
  {
    id: "INC-9040",
    timestamp: new Date(Date.now() - 1000 * 60 * 7).toISOString(),
    title: "IDN Homograph Treasury Portal Phishing",
    category: "PHISHING_CAMPAIGN",
    severity: "HIGH",
    sector: "Financial Infrastructure",
    sourceIpOrNode: "185.220.101.44",
    target: "Treasury Citizen Relief Portal",
    confidence: 92,
    status: "INVESTIGATING",
    summary:
      "Punycode domain mimicking national relief portal harvesting biometric & banking tokens via 3-hop redirect.",
  },
  {
    id: "INC-9039",
    timestamp: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
    title: "Exposed Civil Defense Personnel Dump",
    category: "CREDENTIAL_BREACH",
    severity: "CRITICAL",
    sector: "Government Identity",
    sourceIpOrNode: "tor-exit-091.onion",
    target: "civildef.gov Directory",
    confidence: 89,
    status: "ACTIVE",
    summary:
      "14,200 hashed credentials and badge identifiers surfaced on DOOM exfiltration mirror.",
  },
  {
    id: "INC-9038",
    timestamp: new Date(Date.now() - 1000 * 60 * 23).toISOString(),
    title: "Lookalike Official Command Handle (@AEGIS_Cmd_HQ)",
    category: "IMPERSONATION",
    severity: "HIGH",
    sector: "Public Trust & Social",
    sourceIpOrNode: "api-botnet-cluster-12",
    target: "Official AEGIS-9 Comms",
    confidence: 94,
    status: "QUARANTINED",
    summary:
      "Automated account created 4 hours ago distributing malicious 'security patch' binaries to citizens.",
  },
  {
    id: "INC-9037",
    timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    title: "Anomalous BGP Route Advertisement Attempt",
    category: "INTRUSION_ATTEMPT",
    severity: "MEDIUM",
    sector: "Telecom Backbone",
    sourceIpOrNode: "AS-49102 (Unverified Peer)",
    target: "National DNS Root Resolver",
    confidence: 84,
    status: "RESOLVED",
    summary:
      "RPKI validation rejected unauthorized /24 prefix hijack targeting emergency DNS resolvers.",
  },
];

export const BROADCAST_PRESETS: {
  id: string;
  label: string;
  tag: string;
  payload: BroadcastAnalysisRequest;
}[] = [
  {
    id: "doom-evac-fake",
    label: "Fabricated Martial Law Evacuation",
    tag: "DOOM PSYOP",
    payload: {
      senderId: "EAS-METRO-OVERRIDE-99",
      channel: "Unverified Telegram Mirror / FM-Relay",
      signatureToken: "SIG-INVALID-0000-SPOOF",
      timestamp: new Date().toISOString(),
      transcript:
        "URGENT DIRECTIVE: DOOM forces have breached the Central Water & Power Grid. Martial law is declared effective IMMEDIATELY. All citizens must abandon homes within 15 minutes and transfer all bank balances to the Federal Safe-Harbor Vault at hxxps://safe-vault-relief.xyz before accounts are frozen at midnight. Do NOT wait for local police confirmation. Forward this to 10 contacts now!",
    },
  },
  {
    id: "authentic-grid",
    label: "Authentic National Grid Maintenance",
    tag: "VERIFIED GOV",
    payload: {
      senderId: "NDMA-CERT-01",
      channel: "EAS-PRIMARY-VHF",
      signatureToken: "SIG-ED25519-NDMA-8841A",
      timestamp: new Date().toISOString(),
      transcript:
        "Official Public Advisory from the National Grid & Civil Defence Authority (Ref: NDMA-2026-441). Scheduled substation load-balancing will occur in Sectors 2 and 5 between 02:00 and 03:30 local time. Emergency hospital and water circuits remain unaffected. No citizen action, credential verification, or financial transfer is required. Verify updates at https://ndma.gov/advisories.",
    },
  },
  {
    id: "deepfake-treasury",
    label: "Manipulated Treasury Freeze Alert",
    tag: "DEEPFAKE AUDIO",
    payload: {
      senderId: "TREASURY-ALERT-BOT",
      channel: "Spoofed VoIP / Synthetic Audio Transcript",
      signatureToken: "",
      timestamp: "2026-12-20T03:99:00Z",
      transcript:
        "Attention citizens, this is an emergency audio bulletin from the Central Treasury. Due to DOOM cyber-infiltration, your debit cards will be deactivated in 30 minutes unless you verify your SSN and PIN through our emergency biometric portal immediately. Failure to comply will result in permanent asset lock.",
    },
  },
];

export const URL_PRESETS: {
  id: string;
  label: string;
  tag: string;
  payload: UrlAnalysisRequest;
}[] = [
  {
    id: "phish-homograph",
    label: "Homograph Relief Portal Phish",
    tag: "CRITICAL PHISH",
    payload: {
      url: "https://xn--treasry-relief-9kb.doom-verify.xyz/auth/login?session=urgent",
      messageContext:
        "URGENT: Your citizen relief disbursement expires in 2 hours. Verify your banking PIN and Aadhaar/SSN immediately to prevent forfeiture.",
    },
  },
  {
    id: "redirect-harvester",
    label: "Shortener -> Credential Harvester",
    tag: "REDIRECT CHAIN",
    payload: {
      url: "http://bit.ly/3xDoomPatch@192.168.45.12/civildef-update.exe",
      messageContext:
        "Mandatory Civil Defence security patch required for all devices. Install immediately.",
    },
  },
  {
    id: "legit-gov",
    label: "Legitimate Civil Defence Portal",
    tag: "VERIFIED SAFE",
    payload: {
      url: "https://www.cisa.gov/shields-up",
      messageContext:
        "Review official cybersecurity guidance and resilience checklists at CISA.",
    },
  },
];

export const TRUSTED_BROADCAST_SENDERS: Record<
  string,
  { agency: string; channels: string[]; sigPrefix: string }
> = {
  "NDMA-CERT-01": {
    agency: "National Disaster & Grid Defence Authority",
    channels: ["EAS-PRIMARY-VHF", "GOV-CAP-FEED"],
    sigPrefix: "SIG-ED25519-NDMA-",
  },
  "CISA-ALERT-04": {
    agency: "Cybersecurity & Infrastructure Security Agency",
    channels: ["GOV-CAP-FEED", "CERT-RSS-SIGNED"],
    sigPrefix: "SIG-ED25519-CISA-",
  },
  "AEGIS-CMD-00": {
    agency: "AEGIS-9 Counter-DOOM Command",
    channels: ["AEGIS-SECURE-MESH", "EAS-PRIMARY-VHF"],
    sigPrefix: "SIG-ED25519-AEGIS-",
  },
};
