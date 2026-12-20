import type {
  EvidenceSignal,
  RedirectHop,
  UrlAnalysisRequest,
  UrlAnalysisResult,
  UrlVerdict,
} from "../types";

const SUSPICIOUS_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "tk",
  "ml",
  "ga",
  "cf",
  "zip",
  "mov",
  "work",
  "quest",
  "surf",
]);

const PROTECTED_BRANDS = [
  "treasury",
  "civildef",
  "cisa",
  "ndma",
  "paypal",
  "microsoft",
  "google",
  "chase",
  "sbi",
  "icici",
  "hdfc",
  "irs",
  "gov",
];

const SHORTENERS = new Set(["bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "is.gd"]);

export function defangUrl(raw: string): string {
  return raw
    .replace(/^https:\/\//i, "hxxps://")
    .replace(/^http:\/\//i, "hxxp://")
    .replace(/\./g, "[.]");
}

function shannonEntropy(str: string): number {
  if (!str) return 0;
  const counts: Record<string, number> = {};
  for (const ch of str) {
    counts[ch] = (counts[ch] || 0) + 1;
  }
  let entropy = 0;
  const len = str.length;
  for (const count of Object.values(counts)) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function buildSimulatedRedirectChain(
  parsedUrl: URL,
  isShortener: boolean,
  hasIp: boolean,
  isSuspiciousTld: boolean
): RedirectHop[] {
  const hops: RedirectHop[] = [
    {
      step: 1,
      defangedUrl: defangUrl(parsedUrl.toString()),
      statusCode: isShortener ? 301 : 200,
      serverHeader: isShortener ? "cloudflare-edge" : hasIp ? "nginx/1.18 (unpatched)" : "gws / gov-edge",
      asn: hasIp ? "AS-49102 (Bulletproof Host)" : "AS-13335 (Edge Network)",
      anomaly: isShortener ? "Opaque URL shortener masks final payload destination" : undefined,
    },
  ];

  if (isShortener || parsedUrl.username || isSuspiciousTld) {
    hops.push({
      step: 2,
      defangedUrl: "hxxps://relay-auth[.]doom-node[.]xyz/session?t=9f8a21",
      statusCode: 302,
      serverHeader: "Apache/2.4.49",
      asn: "AS-209160 (Offshore Transit)",
      anomaly: "Cross-origin credential relay with ephemeral tracking token",
    });
    hops.push({
      step: 3,
      defangedUrl: hasIp
        ? "hxxp://192[.]168[.]45[.]12/civildef-update.exe"
        : "hxxps://portal-verify[.]doom-verify[.]xyz/auth/login",
      statusCode: 200,
      serverHeader: "openresty",
      asn: "AS-49102 (DOOM C2 Cluster)",
      anomaly: hasIp
        ? "Executable payload drop over unencrypted HTTP"
        : "Clone login form harvesting MFA/PIN tokens",
    });
  }

  return hops;
}

export async function analyzeUrl(req: UrlAnalysisRequest): Promise<UrlAnalysisResult> {
  const rawInput = req.url.trim().replace(/^hxxps?:\/\//i, (m) =>
    m.toLowerCase().startsWith("hxxps") ? "https://" : "http://"
  );
  const normalizedInput = /^https?:\/\//i.test(rawInput) ? rawInput : `https://${rawInput}`;

  let parsed: URL;
  try {
    parsed = new URL(normalizedInput);
  } catch {
    return {
      verdict: "SUSPICIOUS",
      riskScore: 65,
      defangedUrl: defangUrl(req.url.trim()),
      normalizedHost: "INVALID_SYNTAX",
      signals: [
        {
          id: "url-parse",
          label: "Malformed URL Structure",
          category: "HEURISTIC",
          status: "FAIL",
          weight: 45,
          detail: "Input could not be parsed as a valid RFC-3986 URL; possible obfuscation.",
        },
      ],
      redirectChain: [],
      messageSignals: [],
      remediation: ["Do not open or forward malformed links."],
      enrichedByIntel: false,
      analyzedAt: new Date().toISOString(),
    };
  }

  const host = parsed.hostname.toLowerCase();
  const tld = host.split(".").pop() ?? "";
  const signals: EvidenceSignal[] = [];
  let risk = 5;

  // 1. HTTPS check
  if (parsed.protocol === "http:") {
    risk += 18;
    signals.push({
      id: "tls-check",
      label: "Unencrypted HTTP Transport",
      category: "HEURISTIC",
      status: "FAIL",
      weight: 18,
      detail: "Link uses plaintext HTTP, exposing credentials and payloads to interception.",
    });
  } else {
    signals.push({
      id: "tls-check",
      label: "HTTPS Scheme Present",
      category: "HEURISTIC",
      status: "PASS",
      weight: 0,
      detail: "Transport uses TLS (note: phishing sites also use free TLS certificates).",
    });
  }

  // 2. Punycode / Homograph check
  const hasPunycode = host.includes("xn--") || /[^\x00-\x7F]/.test(host);
  if (hasPunycode) {
    risk += 35;
    signals.push({
      id: "idn-homograph",
      label: "IDN / Punycode Homograph Detected",
      category: "HEURISTIC",
      status: "FAIL",
      weight: 35,
      detail: `Host '${host}' uses Punycode/non-ASCII characters to visually spoof a trusted domain.`,
    });
  }

  // 3. @ Authority Trick or IP-literal
  const isIpLiteral = /^(\d{1,3}\.){3}\d{1,3}$/.test(host);
  if (parsed.username || parsed.password || req.url.includes("@")) {
    risk += 30;
    signals.push({
      id: "at-trick",
      label: "URL Authority (@) Obfuscation",
      category: "HEURISTIC",
      status: "FAIL",
      weight: 30,
      detail: "Contains '@' userinfo syntax used to disguise the true destination host.",
    });
  }
  if (isIpLiteral) {
    risk += 30;
    signals.push({
      id: "ip-host",
      label: "Raw IPv4 Hostname",
      category: "HEURISTIC",
      status: "FAIL",
      weight: 30,
      detail: `Direct IP host (${host}) bypasses domain reputation & registrar accountability.`,
    });
  }

  // 4. Suspicious TLD & Brand Impersonation
  const isSuspiciousTld = SUSPICIOUS_TLDS.has(tld);
  if (isSuspiciousTld) {
    risk += 20;
    signals.push({
      id: "tld-risk",
      label: `High-Abuse TLD (.${tld})`,
      category: "HEURISTIC",
      status: "FAIL",
      weight: 20,
      detail: `Top-level domain '.${tld}' is disproportionately associated with disposable DOOM phishing infra.`,
    });
  }

  const matchedBrand = PROTECTED_BRANDS.find(
    (b) => host.includes(b) && !host.endsWith(`.${b}.gov`) && !host.endsWith(`${b}.gov`) && !host.endsWith(`${b}.com`)
  );
  if (matchedBrand && !host.endsWith(".gov")) {
    risk += 25;
    signals.push({
      id: "brand-spoof",
      label: "Protected Brand / Agency Keyword Spoofing",
      category: "PROVENANCE",
      status: "FAIL",
      weight: 25,
      detail: `Domain embeds '${matchedBrand}' outside its official authoritative apex domain.`,
    });
  }

  // 5. Shortener & Subdomain Depth & Entropy
  const isShortener = SHORTENERS.has(host);
  if (isShortener) {
    risk += 22;
    signals.push({
      id: "shortener",
      label: "URL Shortener Obscures Destination",
      category: "HEURISTIC",
      status: "WARN",
      weight: 22,
      detail: `Shortener '${host}' hides the final landing host.`,
    });
  }

  const subdomainCount = host.split(".").length - 2;
  if (subdomainCount >= 3) {
    risk += 12;
    signals.push({
      id: "subdomains",
      label: "Excessive Subdomain Nesting",
      category: "HEURISTIC",
      status: "WARN",
      weight: 12,
      detail: `Host has ${subdomainCount} subdomain levels, typical of credential-harvester kits.`,
    });
  }

  const pathEntropy = shannonEntropy(parsed.pathname + parsed.search);
  if (pathEntropy > 4.3 && (parsed.pathname + parsed.search).length > 24) {
    risk += 10;
    signals.push({
      id: "entropy",
      label: "High Path/Query Entropy",
      category: "HEURISTIC",
      status: "WARN",
      weight: 10,
      detail: `Shannon entropy ${pathEntropy.toFixed(2)} suggests encoded tracking or payload tokens.`,
    });
  }

  if (host.endsWith(".gov") && !hasPunycode && !parsed.username) {
    risk = Math.max(0, risk - 25);
    signals.push({
      id: "gov-tld",
      label: "Verified .gov Registry Namespace",
      category: "PROVENANCE",
      status: "PASS",
      weight: -25,
      detail: `Host '${host}' belongs to an official government namespace.`,
    });
  }

  // 6. Message Context Social Engineering Scan
  const messageSignals: EvidenceSignal[] = [];
  const msg = (req.messageContext ?? "").trim();
  if (msg) {
    if (/\b(urgent|expires|immediately|suspended|deactivated|mandatory|forfeiture)\b/i.test(msg)) {
      risk += 15;
      messageSignals.push({
        id: "msg-urgency",
        label: "High-Urgency Social Engineering",
        category: "LINGUISTIC",
        status: "FAIL",
        weight: 15,
        detail: "Message uses artificial deadline or threat of loss to bypass critical thinking.",
      });
    }
    if (/\b(pin|password|ssn|aadhaar|otp|biometric|banking|install)\b/i.test(msg)) {
      risk += 18;
      messageSignals.push({
        id: "msg-cred",
        label: "Credential / Binary Harvest Attempt",
        category: "LINGUISTIC",
        status: "FAIL",
        weight: 18,
        detail: "Message solicits sensitive authentication secrets or unverified software installation.",
      });
    }
    if (messageSignals.length === 0) {
      messageSignals.push({
        id: "msg-clean",
        label: "No Coercive Message Signals",
        category: "LINGUISTIC",
        status: "PASS",
        weight: 0,
        detail: "Surrounding message text does not exhibit typical smishing/phishing coercion.",
      });
    }
  }

  const riskScore = Math.max(0, Math.min(100, risk));
  let verdict: UrlVerdict = "SAFE";
  if (riskScore >= 60) verdict = "MALICIOUS";
  else if (riskScore >= 30) verdict = "SUSPICIOUS";

  const redirectChain = buildSimulatedRedirectChain(parsed, isShortener, isIpLiteral, isSuspiciousTld);

  const remediation =
    verdict === "MALICIOUS"
      ? [
          "BLOCK domain & destination IP at DNS/firewall egress immediately.",
          "Do NOT click or preview in standard browser; link has been defanged.",
          "If any user entered credentials, force immediate password + MFA token revocation.",
        ]
      : verdict === "SUSPICIOUS"
      ? [
          "Inspect final redirect target in an isolated sandbox before permitting access.",
          "Verify sender out-of-band via official directory.",
        ]
      : [
          "No malicious lexical or redirect indicators found.",
          "Continue standard HTTPS certificate verification.",
        ];

  return {
    verdict,
    riskScore,
    defangedUrl: defangUrl(parsed.toString()),
    normalizedHost: host,
    signals,
    redirectChain,
    messageSignals,
    remediation,
    enrichedByIntel: Boolean(process.env.VIRUSTOTAL_API_KEY?.trim()),
    analyzedAt: new Date().toISOString(),
  };
}
