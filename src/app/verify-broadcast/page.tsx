"use client";

import { useState } from "react";
import { AlertOctagon, CheckCircle2, Radio, Search, ShieldAlert } from "lucide-react";
import { BROADCAST_PRESETS } from "@/lib/fixtures";
import type { BroadcastAnalysisResult } from "@/lib/types";
import {
  ExportDossierButton,
  InfoBanner,
  ScoreBar,
  SignalList,
} from "@/components/SecurityWidgets";

export default function VerifyBroadcastPage() {
  const [senderId, setSenderId] = useState(BROADCAST_PRESETS[0].payload.senderId);
  const [channel, setChannel] = useState(BROADCAST_PRESETS[0].payload.channel);
  const [signatureToken, setSignatureToken] = useState(
    BROADCAST_PRESETS[0].payload.signatureToken ?? ""
  );
  const [timestamp, setTimestamp] = useState(BROADCAST_PRESETS[0].payload.timestamp ?? "");
  const [transcript, setTranscript] = useState(BROADCAST_PRESETS[0].payload.transcript);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BroadcastAnalysisResult | null>(null);

  function loadPreset(presetId: string) {
    const preset = BROADCAST_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSenderId(preset.payload.senderId);
    setChannel(preset.payload.channel);
    setSignatureToken(preset.payload.signatureToken ?? "");
    setTimestamp(preset.payload.timestamp ?? "");
    setTranscript(preset.payload.transcript);
    setResult(null);
    setError(null);
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId,
          channel,
          signatureToken,
          timestamp,
          transcript,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Analysis failed.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while contacting verification engine.");
    } finally {
      setLoading(false);
    }
  }

  function renderHighlightedTranscript(text: string) {
    if (!result || result.highlightedSpans.length === 0) {
      return <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{text}</p>;
    }
    const phrases = result.highlightedSpans.map((s) => s.phrase);
    const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);

    return (
      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
        {parts.map((part, idx) => {
          const matched = result.highlightedSpans.find(
            (s) => s.phrase.toLowerCase() === part.toLowerCase()
          );
          if (!matched) return <span key={idx}>{part}</span>;
          return (
            <mark
              key={idx}
              title={matched.reason}
              className="rounded bg-rose-500/25 border border-rose-500/40 px-1 py-0.5 text-rose-200 font-medium"
            >
              {part}
            </mark>
          );
        })}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1f2633] pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Broadcast Verifier
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Verify sender registry, Ed25519 CAP signatures, metadata timestamps, and coercive
            rhetoric.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {BROADCAST_PRESETS.map((preset) => (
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
        Trusted Demo Senders: <code className="text-cyan-300">NDMA-CERT-01</code>,{" "}
        <code className="text-cyan-300">CISA-ALERT-04</code>, or{" "}
        <code className="text-cyan-300">AEGIS-CMD-00</code>. Load any preset above or paste a
        custom emergency alert to inspect provenance and manipulation signals.
      </InfoBanner>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                SENDER ID
              </label>
              <input
                type="text"
                value={senderId}
                onChange={(e) => setSenderId(e.target.value)}
                placeholder="e.g. NDMA-CERT-01"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                DISTRIBUTION CHANNEL
              </label>
              <input
                type="text"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                placeholder="e.g. EAS-PRIMARY-VHF"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                CAP / ED25519 SIGNATURE
              </label>
              <input
                type="text"
                value={signatureToken}
                onChange={(e) => setSignatureToken(e.target.value)}
                placeholder="SIG-ED25519-..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                ISO TIMESTAMP
              </label>
              <input
                type="text"
                value={timestamp}
                onChange={(e) => setTimestamp(e.target.value)}
                placeholder="2026-12-20T10:00:00Z"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              BROADCAST TRANSCRIPT / ALERT BODY
            </label>
            <textarea
              rows={7}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste emergency broadcast or audio transcript..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-xs text-slate-100 leading-relaxed focus:border-cyan-500 focus:outline-none"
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
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 transition-colors"
          >
            <Search className="h-4 w-4" />
            {loading ? "VERIFYING PROVENANCE..." : "VERIFY BROADCAST INTEGRITY"}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {!result ? (
            <div className="h-full min-h-[360px] rounded-xl border border-dashed border-slate-800 bg-slate-900/20 flex flex-col items-center justify-center p-8 text-center">
              <Radio className="h-10 w-10 text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-300">
                Ready to verify emergency broadcast provenance
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-md">
                Select a preset or submit custom alert metadata to inspect cryptographic integrity,
                linguistic coercion markers, and counter-action steps.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-5">
              {/* Verdict Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  {result.verdict === "FABRICATED" ? (
                    <AlertOctagon className="h-8 w-8 text-rose-400" />
                  ) : result.verdict === "AUTHENTIC" ? (
                    <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                  ) : (
                    <ShieldAlert className="h-8 w-8 text-amber-400" />
                  )}
                  <div>
                    <div className="text-[11px] font-mono text-slate-400">VERIFICATION VERDICT</div>
                    <div
                      className={`text-xl font-bold font-mono ${
                        result.verdict === "FABRICATED"
                          ? "text-rose-400"
                          : result.verdict === "AUTHENTIC"
                          ? "text-emerald-400"
                          : "text-amber-300"
                      }`}
                    >
                      {result.verdict}
                    </div>
                  </div>
                </div>
                <ExportDossierButton
                  filename={`broadcast-dossier-${Date.now()}.json`}
                  data={result}
                />
              </div>

              <p className="text-xs text-slate-200 leading-relaxed">{result.summary}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                <ScoreBar label="Authenticity Confidence" value={result.authenticityScore} />
                <ScoreBar
                  label="Manipulation / PsyOp Risk"
                  value={result.manipulationRisk}
                  inverseDanger
                />
              </div>

              {result.highlightedSpans.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-mono text-rose-300">
                    FLAGGED TRANSCRIPT SPANS ({result.highlightedSpans.length})
                  </div>
                  <div className="rounded-lg border border-rose-500/25 bg-slate-950/80 p-3.5">
                    {renderHighlightedTranscript(transcript)}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-400">EVIDENCE BREAKDOWN</div>
                <SignalList signals={result.signals} />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="text-xs font-mono text-cyan-400">RECOMMENDED COUNTERMEASURES</div>
                <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5">
                  {result.recommendedActions.map((act, i) => (
                    <li key={i}>{act}</li>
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
