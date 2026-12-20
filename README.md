# AEGIS-9 // Counter-DOOM Cyber Defence & Counterintelligence

> **GDG PCE — Doom's Reckoning (26-Hour Hackathon)**  
> **Mission 3:** Cybersecurity, Digital Defence & Counterintelligence

**AEGIS-9** is an end-to-end, Vercel-ready digital defence and counterintelligence command platform designed to detect and neutralize DOOM's digital infiltration vectors: fabricated emergency broadcasts, homograph phishing campaigns, credential breaches, and official account impersonation.

---

## Core Capabilities

1. **Command Center (`/`)**
   - Live-streaming Counterintelligence Telemetry feed with category filtering, pause/resume controls, and an interactive Incident Dossier inspector (`Quarantine Vector` / `Mark Mitigated`).
2. **Emergency Broadcast & Deepfake Verifier (`/verify-broadcast`)**
   - Verifies sender identity against trusted agency registries (`NDMA-CERT-01`, `CISA-ALERT-04`, `AEGIS-CMD-00`), validates Ed25519 CAP signatures, checks ISO-8601 metadata integrity, and highlights coercive/panic-engineering spans directly in the transcript.
3. **Phishing & Malicious URL Lab (`/analyze-url`)**
   - Safely **defangs** untrusted URLs (`hxxps://`, `[.]`) so malicious links are never rendered as clickable anchors.
   - Detects Punycode/IDN homographs, `@` authority obfuscation, raw IPv4 hosts, high-abuse TLDs, Shannon entropy anomalies, redirect hop chains, and social-engineering SMS/email context.
4. **Breach & Identity Impersonation Monitor (`/breach-monitor`)**
   - Checks emails, domains, and handles against DOOM exfiltration records, surfaces lookalike impersonation accounts with similarity scores, supports 1-click takedown requests, and provides an interactive containment playbook.
5. **Zero-Failure Deterministic Engine + Optional Live AI/Intel Enrichment**
   - Runs 100% deterministically with zero external API keys required (ideal for live judging and demos), with optional `GEMINI_API_KEY`, `VIRUSTOTAL_API_KEY`, and `HIBP_API_KEY` enrichment behind environment variables.

---

## Architecture

```mermaid
flowchart LR
    U["Operator / Citizen UI (Next.js App Router)"] --> API["Next.js API Routes (/api/analyze/*)"]
    API --> V["Input Validation & URL Defanging"]
    V --> B["Broadcast Provenance & PsyOp Engine"]
    V --> P["URL Lexical & Redirect Forensics Engine"]
    V --> I["Breach & Impersonation Intelligence Engine"]
    B -.->|"Optional GEMINI_API_KEY"| G["Gemini Analyst Enrichment"]
    P -.->|"Optional VIRUSTOTAL_API_KEY"| VT["Threat Intel Lookup"]
    B & P & I --> D["JSON Incident Dossier Export"]
```

---

## Local Setup & Run

### Prerequisites
- Node.js 20+ (tested on Node 24)
- npm 10+

### Installation
```bash
git clone https://github.com/Shubhzp01/Trojans.git
cd Trojans
npm install
```

### Environment Variables (Optional)
Copy `.env.example` to `.env.local` if you want to enable optional live API enrichment:
```bash
cp .env.example .env.local
```
Never commit `.env` or `.env.local`. All analysis modules work out-of-the-box without keys.

### Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Production Build & Type Check
```bash
npx tsc --noEmit
npm run build
npm start
```

---

## Deploying to Vercel

1. Push this repository to GitHub (`main` branch).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Framework Preset: **Next.js** (auto-detected).
4. Optional: Add `GEMINI_API_KEY` in Vercel Project Settings -> Environment Variables.
5. Click **Deploy**. Verify `/api/health` returns `{"status":"operational"}`.

---

## 3-Minute Demo Script (For Judging & Demo Video)

- **0:00 – 0:35 | The Crisis & Command Center (`/`)**
  - Explain DOOM's digital infiltration: fake emergency alerts, phishing links, and stolen credentials.
  - Show the live telemetry feed on `/`, filter by category, click an incident, and click **Quarantine Vector** to show live state response.
- **0:35 – 1:25 | Emergency Broadcast Verifier (`/verify-broadcast`)**
  - Load the **[DOOM PSYOP] Fabricated Martial Law Evacuation** preset and click **Verify Broadcast Integrity**.
  - Point out the `FABRICATED` verdict, failed Ed25519 signature, unrecognized sender, and **highlighted coercive phrases** in the transcript.
  - Switch to **[VERIFIED GOV] Authentic National Grid Maintenance** to contrast a passing `AUTHENTIC` verdict and export the JSON Dossier.
- **1:25 – 2:15 | Phishing & URL Forensics (`/analyze-url`)**
  - Load **[CRITICAL PHISH] Homograph Relief Portal Phish** and run inspection.
  - Highlight the **defanged URL** (`hxxps://...`), Punycode `xn--` detection, and 3-hop redirect chain inspector.
- **2:15 – 2:50 | Breach & Impersonation Monitor (`/breach-monitor`)**
  - Query `elena.vance@civildef.gov`. Show exposed credential fields (masked safely), active Telegram/X impersonators, click **Issue Takedown Notice**, and check off the containment playbook.
- **2:50 – 3:00 | Edge Cases & Wrap-Up**
  - Mention strict API input validation (400 on malformed/oversized inputs), zero hardcoded secrets, and deterministic offline-safe fallback so the platform never fails under load.
