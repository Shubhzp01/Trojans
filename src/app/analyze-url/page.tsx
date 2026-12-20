"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Link2Off,
  Search,
  ShieldAlert,
  ShieldX,
} from "lucide-react";
import { URL_PRESETS } from "@/lib/fixtures";
import type { UrlAnalysisResult } from "@/lib/types";
import {
  ExportDossierButton,
  InfoBanner,
  ScoreBar,
  SignalList,
} from "@/components/SecurityWidgets";

export default function AnalyzeUrlPage() {
  const [url, setUrl] = useState(URL_PRESETS[0].payload.url);
  const [messageContext, setMessageContext] = useState(
    URL_PRESETS[0].payload.messageContext ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);

  function loadPreset(id: string) {
    const preset = URL_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setUrl(preset.payload.url);
    setMessageContext(preset.payload.messageContext ?? "");
    setResult(null);
    setError(null);
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze/url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, messageContext }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "URL analysis failed.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while contacting URL forensics engine.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1f2633] pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">URL Forensics</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Defang untrusted links, detect Punycode homographs, trace redirect chains, and score
            message context.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {URL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => loadPreset(preset.id)}
              className="rounded-md border border-[#283347] bg-[#121822] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-[#192130] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <InfoBanner>
        <strong>Zero-Execution Guarantee:</strong> Untrusted URLs are automatically defanged (
        <code>hxxps://</code>, <code>[.]</code>) and never rendered as clickable hyperlinks.
      </InfoBanner>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-4"
        >
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              SUSPICIOUS URL (RAW OR DEFANGED)
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example-verify.xyz/login"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-mono text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              ACCOMPANYING SMS / EMAIL MESSAGE (OPTIONAL)
            </label>
            <textarea
              rows={5}
              value={messageContext}
              onChange={(e) => setMessageContext(e.target.value)}
              placeholder="Paste the SMS, email, or chat message containing this link..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-xs text-slate-100 leading-relaxed focus:border-amber-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50 transition-colors"
          >
            <Search className="h-4 w-4" />
            {loading ? "ANALYZING THREAT VECTORS..." : "INSPECT URL & REDIRECT CHAIN"}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {!result ? (
            <div className="h-full min-h-[340px] rounded-xl border border-dashed border-slate-800 bg-slate-900/20 flex flex-col items-center justify-center p-8 text-center">
              <Link2Off className="h-10 w-10 text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-300">
                Submit a URL or load a preset to begin forensic inspection
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-md">
                Evaluates Punycode/IDN spoofing, authority tricks, entropy, redirect hops, and
                social-engineering urgency.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  {result.verdict === "MALICIOUS" ? (
                    <ShieldX className="h-8 w-8 text-rose-400" />
                  ) : result.verdict === "SUSPICIOUS" ? (
                    <ShieldAlert className="h-8 w-8 text-amber-400" />
                  ) : (
                    <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                  )}
                  <div>
                    <div className="text-[11px] font-mono text-slate-400">THREAT VERDICT</div>
                    <div
                      className={`text-xl font-bold font-mono ${
                        result.verdict === "MALICIOUS"
                          ? "text-rose-400"
                          : result.verdict === "SUSPICIOUS"
                          ? "text-amber-300"
                          : "text-emerald-400"
                      }`}
                    >
                      {result.verdict}
                    </div>
                  </div>
                </div>
                <ExportDossierButton
                  filename={`url-forensics-${Date.now()}.json`}
                  data={result}
                />
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-2">
                <div className="text-[10px] font-mono text-slate-400">
                  DEFANGED TARGET (NON-EXECUTABLE)
                </div>
                <div className="font-mono text-xs text-amber-200 break-all select-all">
                  {result.defangedUrl}
                </div>
                <div className="text-[11px] text-slate-400">
                  Normalized Host:{" "}
                  <span className="font-mono text-slate-200">{result.normalizedHost}</span>
                </div>
              </div>

              <ScoreBar label="Phishing / Malware Risk Score" value={result.riskScore} inverseDanger />

              {/* Redirect Chain */}
              {result.redirectChain.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-mono text-slate-400">
                    TRACED REDIRECT CHAIN ({result.redirectChain.length} HOPS)
                  </div>
                  <div className="space-y-2">
                    {result.redirectChain.map((hop) => (
                      <div
                        key={hop.step}
                        className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className="inline-flex items-center gap-1.5 font-mono text-cyan-300">
                            HOP {hop.step} <ArrowRight className="h-3 w-3" /> HTTP {hop.statusCode}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">{hop.asn}</span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-200 break-all">
                          {hop.defangedUrl}
                        </div>
                        {hop.anomaly && (
                          <div className="mt-1.5 text-[11px] text-rose-300 font-medium">
                            Anomaly: {hop.anomaly}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-400">
                  DOMAIN &amp; LEXICAL SIGNALS
                </div>
                <SignalList signals={result.signals} />
              </div>

              {result.messageSignals.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-mono text-slate-400">
                    MESSAGE SOCIAL-ENGINEERING SIGNALS
                  </div>
                  <SignalList signals={result.messageSignals} />
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="text-xs font-mono text-amber-400">REMEDIATION STEPS</div>
                <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5">
                  {result.remediation.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
