"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Clock, Eraser, Radio, Search } from "lucide-react";
import { BROADCAST_PRESETS } from "@/lib/fixtures";
import type { BroadcastAnalysisResult } from "@/lib/types";
import {
  AnalysisSkeleton,
  Button,
  EmptyState,
  Field,
  Input,
  Panel,
  Textarea,
} from "@/components/ui/Primitives";
import {
  EngineProvenanceNote,
  LedgerEvidenceList,
  RiskMeter,
  VerdictBanner,
} from "@/components/ui/Ledger";
import { useToast } from "@/components/ui/ToastProvider";

export function BroadcastVerifierV2() {
  const { pushToast } = useToast();
  const [senderId, setSenderId] = useState(BROADCAST_PRESETS[0].payload.senderId);
  const [channel, setChannel] = useState(BROADCAST_PRESETS[0].payload.channel);
  const [signatureToken, setSignatureToken] = useState(
    BROADCAST_PRESETS[0].payload.signatureToken ?? ""
  );
  const [timestamp, setTimestamp] = useState(BROADCAST_PRESETS[0].payload.timestamp ?? "");
  const [transcript, setTranscript] = useState(BROADCAST_PRESETS[0].payload.transcript);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ transcript?: string }>({});
  const [result, setResult] = useState<BroadcastAnalysisResult | null>(null);
  const [activeSpanIdx, setActiveSpanIdx] = useState<number | null>(null);

  function loadPreset(presetId: string) {
    const preset = BROADCAST_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const prevSnapshot = { senderId, channel, signatureToken, timestamp, transcript, result };
    setSenderId(preset.payload.senderId);
    setChannel(preset.payload.channel);
    setSignatureToken(preset.payload.signatureToken ?? "");
    setTimestamp(preset.payload.timestamp ?? "");
    setTranscript(preset.payload.transcript);
    setResult(null);
    setActiveSpanIdx(null);
    setError(null);
    setFieldErrors({});
    if (prevSnapshot.result) {
      pushToast({
        title: `Loaded preset: ${preset.label}`,
        description: "Previous verification report cleared.",
        onUndo: () => {
          setSenderId(prevSnapshot.senderId);
          setChannel(prevSnapshot.channel);
          setSignatureToken(prevSnapshot.signatureToken);
          setTimestamp(prevSnapshot.timestamp);
          setTranscript(prevSnapshot.transcript);
          setResult(prevSnapshot.result);
        },
      });
    }
  }

  function clearForm() {
    setSenderId("");
    setChannel("");
    setSignatureToken("");
    setTimestamp("");
    setTranscript("");
    setResult(null);
    setActiveSpanIdx(null);
    setError(null);
    setFieldErrors({});
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = transcript.trim();
    if (trimmed.length < 10) {
      setFieldErrors({ transcript: "Enter at least 10 characters of broadcast text to verify." });
      return;
    }
    if (trimmed.length > 5000) {
      setFieldErrors({ transcript: "Transcript must be 5,000 characters or fewer." });
      return;
    }

    setFieldErrors({});
    setError(null);
    setLoading(true);
    setActiveSpanIdx(null);

    try {
      const res = await fetch("/api/analyze/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId,
          channel,
          signatureToken,
          timestamp,
          transcript: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Unable to verify broadcast. Check your inputs and retry.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while reaching the verification service. Confirm your connection and retry.");
    } finally {
      setLoading(false);
    }
  }

  // Sort flagged phrases longest-first so shorter substrings never break longer matches
  function renderHighlightedTranscript(text: string) {
    if (!result || result.highlightedSpans.length === 0) {
      return (
        <p style={{ color: "var(--text-secondary)" }} className="text-[13px] leading-relaxed whitespace-pre-wrap">
          {text}
        </p>
      );
    }

    const sortedSpans = [...result.highlightedSpans].sort(
      (a, b) => b.phrase.length - a.phrase.length
    );
    const escaped = sortedSpans.map((s) => s.phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);

    return (
      <p style={{ color: "var(--text-primary)" }} className="text-[13px] leading-7 whitespace-pre-wrap">
        {parts.map((part, idx) => {
          const spanIndex = result.highlightedSpans.findIndex(
            (s) => s.phrase.toLowerCase() === part.toLowerCase()
          );
          if (spanIndex === -1) return <span key={idx}>{part}</span>;
          const isSelected = activeSpanIdx === spanIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveSpanIdx(isSelected ? null : spanIndex)}
              aria-pressed={isSelected}
              style={{
                backgroundColor: "var(--danger-bg)",
                color: "var(--danger-fg)",
                borderColor: isSelected ? "var(--focus-ring)" : "var(--danger-border)",
              }}
              className="inline rounded border px-1 py-0.5 font-medium focus-ring cursor-pointer"
            >
              {part}
            </button>
          );
        })}
      </p>
    );
  }

  const extractedLink = result?.highlightedSpans.find((s) =>
    /hxxps?:\/\/|https?:\/\/|bit\.ly\/|\.xyz\b|\.top\b/i.test(s.phrase)
  )?.phrase;

  return (
    <div className="space-y-6">
      <div
        style={{ borderColor: "var(--border-subtle)" }}
        className="flex flex-col gap-4 border-b pb-5"
      >
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">Broadcast Verifier</h1>
          <p style={{ color: "var(--text-secondary)" }} className="text-[13px] max-w-2xl">
            Validate agency sender registries, Ed25519 CAP signatures, timestamp integrity, and
            manipulative language patterns before relaying an alert.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span style={{ color: "var(--text-muted)" }} className="text-xs font-medium mr-1">
            Sample alerts:
          </span>
          {BROADCAST_PRESETS.map((preset) => (
            <Button
              key={preset.id}
              variant="secondary"
              size="sm"
              onClick={() => loadPreset(preset.id)}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>

      <EngineProvenanceNote enriched={result?.enrichedByAi} enrichedLabel="AI analyst enrichment active">
        Trusted demo sender IDs: <code>NDMA-CERT-01</code>, <code>CISA-ALERT-04</code>,{" "}
        <code>AEGIS-CMD-00</code>.
      </EngineProvenanceNote>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Panel className="lg:col-span-5 p-5">
          <form onSubmit={handleAnalyze} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Field id="bv-sender" label="Sender ID">
                <Input
                  id="bv-sender"
                  value={senderId}
                  onChange={(e) => setSenderId(e.target.value)}
                  maxLength={120}
                  placeholder="NDMA-CERT-01"
                  className="font-mono"
                />
              </Field>
              <Field id="bv-channel" label="Distribution channel">
                <Input
                  id="bv-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  maxLength={120}
                  placeholder="EAS-PRIMARY-VHF"
                  className="font-mono"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Field id="bv-sig" label="Ed25519 signature token">
                <Input
                  id="bv-sig"
                  value={signatureToken}
                  onChange={(e) => setSignatureToken(e.target.value)}
                  maxLength={160}
                  placeholder="SIG-ED25519-..."
                  className="font-mono"
                />
              </Field>
              <Field
                id="bv-timestamp"
                label="ISO-8601 timestamp"
                action={
                  <button
                    type="button"
                    onClick={() => setTimestamp(new Date().toISOString())}
                    style={{ color: "var(--accent-text)" }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium hover:underline focus-ring rounded cursor-pointer"
                  >
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Now
                  </button>
                }
              >
                <Input
                  id="bv-timestamp"
                  value={timestamp}
                  onChange={(e) => setTimestamp(e.target.value)}
                  maxLength={64}
                  placeholder="2026-12-20T10:00:00Z"
                  className="font-mono"
                />
              </Field>
            </div>

            <Field
              id="bv-transcript"
              label="Broadcast transcript"
              required
              charCount={transcript.length}
              maxLength={5000}
              error={fieldErrors.transcript}
              hint="Minimum 10 characters. Embedded links are never executed."
            >
              <Textarea
                id="bv-transcript"
                rows={7}
                value={transcript}
                onChange={(e) => {
                  setTranscript(e.target.value);
                  if (fieldErrors.transcript) setFieldErrors({});
                }}
                maxLength={5000}
                hasError={Boolean(fieldErrors.transcript)}
                aria-describedby={fieldErrors.transcript ? "bv-transcript-error" : "bv-transcript-hint"}
                placeholder="Paste emergency alert text or synthetic audio transcript..."
              />
            </Field>

            {error && (
              <div
                role="alert"
                style={{
                  backgroundColor: "var(--danger-bg)",
                  borderColor: "var(--danger-border)",
                  color: "var(--danger-fg)",
                }}
                className="rounded-md border px-3 py-2.5 text-xs font-medium"
              >
                {error}
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <Button type="submit" variant="primary" size="lg" loading={loading} className="flex-1">
                <Search className="h-4 w-4" aria-hidden="true" />
                {loading ? "Verifying..." : "Verify broadcast"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={clearForm}
                aria-label="Clear form"
              >
                <Eraser className="h-4 w-4" aria-hidden="true" />
                Clear
              </Button>
            </div>
          </form>
        </Panel>

        <div className="lg:col-span-7" aria-live="polite">
          {loading ? (
            <AnalysisSkeleton />
          ) : !result ? (
            <Panel className="min-h-[380px] flex items-center justify-center">
              <EmptyState
                icon={<Radio className="h-5 w-5" aria-hidden="true" />}
                title="No verification report yet"
                description="Choose a sample alert above or enter your own sender metadata and transcript, then select Verify broadcast."
              />
            </Panel>
          ) : (
            <Panel className="p-5 sm:p-6 space-y-6 animate-fade-up">
              <VerdictBanner
                eyebrow="Broadcast verification verdict"
                verdict={result.verdict}
                tone={
                  result.verdict === "FABRICATED"
                    ? "danger"
                    : result.verdict === "AUTHENTIC"
                    ? "success"
                    : "warning"
                }
                summary={result.summary}
                copyText={`Sentinel Verdict: ${result.verdict} (Authenticity ${result.authenticityScore}/100, Manipulation risk ${result.manipulationRisk}/100). ${result.summary}`}
                exportFilename={`broadcast-dossier-${Date.now()}.json`}
                exportData={result}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <RiskMeter label="Authenticity score" value={result.authenticityScore} />
                <RiskMeter
                  label="Manipulation risk"
                  value={result.manipulationRisk}
                  inverseDanger
                />
              </div>

              {result.highlightedSpans.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold">
                      Flagged phrases ({result.highlightedSpans.length})
                    </h3>
                    {extractedLink && (
                      <Link
                        href={`/analyze-url?url=${encodeURIComponent(extractedLink)}`}
                        style={{ color: "var(--accent-text)" }}
                        className="inline-flex items-center gap-1 text-xs font-medium hover:underline focus-ring rounded"
                      >
                        Inspect embedded link in URL Forensics
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>

                  <div
                    style={{
                      backgroundColor: "var(--surface-canvas)",
                      borderColor: "var(--border-subtle)",
                    }}
                    className="rounded-md border p-4"
                  >
                    {renderHighlightedTranscript(transcript)}
                  </div>

                  {/* Accessible non-hover explanation legend */}
                  <ul className="space-y-1.5 text-xs">
                    {result.highlightedSpans.map((span, idx) => (
                      <li
                        key={`${span.phrase}-${idx}`}
                        style={{
                          backgroundColor:
                            activeSpanIdx === idx ? "var(--danger-bg)" : "var(--surface-subtle)",
                          borderColor:
                            activeSpanIdx === idx ? "var(--danger-border)" : "transparent",
                        }}
                        className="rounded border px-3 py-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
                      >
                        <code style={{ color: "var(--danger-fg)" }} className="font-semibold">
                          &ldquo;{span.phrase}&rdquo;
                        </code>
                        <span style={{ color: "var(--text-secondary)" }}>{span.reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold">Evidence ledger</h3>
                <LedgerEvidenceList signals={result.signals} />
              </div>

              <div
                style={{ borderColor: "var(--border-subtle)" }}
                className="space-y-2 pt-4 border-t"
              >
                <h3 className="text-xs font-semibold">Recommended actions</h3>
                <ul
                  style={{ color: "var(--text-secondary)" }}
                  className="space-y-1.5 text-[13px] list-disc pl-5"
                >
                  {result.recommendedActions.map((act, i) => (
                    <li key={i}>{act}</li>
                  ))}
                </ul>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
