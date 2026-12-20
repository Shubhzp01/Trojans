"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Eraser, Link2, Search } from "lucide-react";
import { URL_PRESETS } from "@/lib/fixtures";
import type { UrlAnalysisResult } from "@/lib/types";
import {
  AnalysisSkeleton,
  Button,
  CopyButton,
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

export function UrlForensicsV2() {
  const { pushToast } = useToast();
  const [url, setUrl] = useState(URL_PRESETS[0].payload.url);
  const [messageContext, setMessageContext] = useState(
    URL_PRESETS[0].payload.messageContext ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ url?: string }>({});
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);

  // Support 1-click handoff from Threat Triage or Broadcast Verifier
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const passedUrl = params.get("url");
      if (passedUrl && passedUrl.trim().length > 0) {
        setUrl(passedUrl.trim());
        setMessageContext("");
        setResult(null);
      }
    } catch {
      // ignore
    }
  }, []);

  function loadPreset(id: string) {
    const preset = URL_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    const prevSnapshot = { url, messageContext, result };
    setUrl(preset.payload.url);
    setMessageContext(preset.payload.messageContext ?? "");
    setResult(null);
    setError(null);
    setFieldErrors({});
    if (prevSnapshot.result) {
      pushToast({
        title: `Loaded preset: ${preset.label}`,
        description: "Previous URL report cleared.",
        onUndo: () => {
          setUrl(prevSnapshot.url);
          setMessageContext(prevSnapshot.messageContext);
          setResult(prevSnapshot.result);
        },
      });
    }
  }

  function clearForm() {
    setUrl("");
    setMessageContext("");
    setResult(null);
    setError(null);
    setFieldErrors({});
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();
    if (trimmed.length < 4) {
      setFieldErrors({ url: "Enter a URL or domain of at least 4 characters." });
      return;
    }
    if (trimmed.length > 2048) {
      setFieldErrors({ url: "URL must be 2,048 characters or fewer." });
      return;
    }

    setFieldErrors({});
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/analyze/url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed, messageContext: messageContext.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "URL inspection failed. Verify input and retry.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while contacting URL forensics service. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div
        style={{ borderColor: "var(--border-subtle)" }}
        className="flex flex-col gap-4 border-b pb-5"
      >
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">URL Forensics</h1>
          <p style={{ color: "var(--text-secondary)" }} className="text-[13px] max-w-2xl">
            Safely defang suspicious links, detect Punycode homographs and authority tricks, trace
            redirect hops, and evaluate social-engineering context.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span style={{ color: "var(--text-muted)" }} className="text-xs font-medium mr-1">
            Sample links:
          </span>
          {URL_PRESETS.map((preset) => (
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

      <EngineProvenanceNote enriched={result?.enrichedByIntel} enrichedLabel="Threat intel lookup active">
        Links are automatically defanged (<code>hxxps://</code>, <code>[.]</code>) and never
        rendered as clickable anchors. Redirect hops are simulated offline.
      </EngineProvenanceNote>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Panel className="lg:col-span-5 p-5">
          <form onSubmit={handleAnalyze} noValidate className="space-y-4">
            <Field
              id="uf-url"
              label="Suspicious URL (raw or defanged)"
              required
              charCount={url.length}
              maxLength={2048}
              error={fieldErrors.url}
              hint="Supports https://, http://, hxxps://, or bare domains."
            >
              <Input
                id="uf-url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (fieldErrors.url) setFieldErrors({});
                }}
                maxLength={2048}
                hasError={Boolean(fieldErrors.url)}
                aria-describedby={fieldErrors.url ? "uf-url-error" : "uf-url-hint"}
                placeholder="https://example-verify.xyz/login"
                className="font-mono"
              />
            </Field>

            <Field
              id="uf-msg"
              label="Accompanying SMS or email text (optional)"
              charCount={messageContext.length}
              maxLength={3000}
              hint="Checks for urgency, threats, and credential or APK prompts."
            >
              <Textarea
                id="uf-msg"
                rows={5}
                value={messageContext}
                onChange={(e) => setMessageContext(e.target.value)}
                maxLength={3000}
                aria-describedby="uf-msg-hint"
                placeholder="Paste the message that contained this link..."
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
                {loading ? "Inspecting..." : "Inspect URL"}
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
            <Panel className="min-h-[340px] flex items-center justify-center">
              <EmptyState
                icon={<Link2 className="h-5 w-5" aria-hidden="true" />}
                title="No URL report yet"
                description="Load a sample link or paste a suspicious URL to inspect domain heuristics, redirect hops, and message risk."
              />
            </Panel>
          ) : (
            <Panel className="p-5 sm:p-6 space-y-6 animate-fade-up">
              <VerdictBanner
                eyebrow="URL threat verdict"
                verdict={result.verdict}
                tone={
                  result.verdict === "MALICIOUS"
                    ? "danger"
                    : result.verdict === "SUSPICIOUS"
                    ? "warning"
                    : "success"
                }
                summary={`Normalized host ${result.normalizedHost} scored ${result.riskScore}/100 risk with ${result.signals.length} domain checks and ${result.redirectChain.length} traced redirect ${result.redirectChain.length === 1 ? "hop" : "hops"}.`}
                copyText={`Sentinel URL Verdict: ${result.verdict} (${result.riskScore}/100). Defanged: ${result.defangedUrl}`}
                exportFilename={`url-forensics-${Date.now()}.json`}
                exportData={result}
              />

              {/* Safe defanged artifact block */}
              <div
                style={{
                  backgroundColor: "var(--surface-canvas)",
                  borderColor: "var(--border-subtle)",
                }}
                className="rounded-md border p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    style={{ color: "var(--text-muted)" }}
                    className="font-mono text-[11px] uppercase tracking-wider"
                  >
                    Defanged target (non-executable)
                  </span>
                  <CopyButton text={result.defangedUrl} label="Copy defanged" />
                </div>
                <div
                  style={{ color: "var(--text-primary)" }}
                  className="font-mono text-xs break-all select-all"
                >
                  {result.defangedUrl}
                </div>
                <div style={{ color: "var(--text-muted)" }} className="text-[11px]">
                  Host: <code className="font-mono">{result.normalizedHost}</code>
                </div>
              </div>

              <RiskMeter label="Phishing / malware risk" value={result.riskScore} inverseDanger />

              {result.redirectChain.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold">
                      Redirect chain ({result.redirectChain.length}{" "}
                      {result.redirectChain.length === 1 ? "hop" : "hops"})
                    </h3>
                    <span style={{ color: "var(--text-muted)" }} className="text-[11px]">
                      Simulated trace
                    </span>
                  </div>
                  <ol
                    style={{ borderColor: "var(--border-subtle)" }}
                    className="divide-y rounded-lg border overflow-hidden"
                  >
                    {result.redirectChain.map((hop) => (
                      <li
                        key={hop.step}
                        style={{
                          backgroundColor: "var(--surface-base)",
                          borderColor: "var(--border-subtle)",
                        }}
                        className="p-3.5 text-xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            style={{ color: "var(--accent-text)" }}
                            className="inline-flex items-center gap-1.5 font-mono font-medium"
                          >
                            Hop {hop.step}
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            HTTP {hop.statusCode}
                          </span>
                          <span style={{ color: "var(--text-muted)" }} className="font-mono text-[11px]">
                            {hop.asn}
                          </span>
                        </div>
                        <div className="font-mono break-all">{hop.defangedUrl}</div>
                        {hop.anomaly && (
                          <div style={{ color: "var(--danger-fg)" }} className="text-[11px] font-medium">
                            Anomaly: {hop.anomaly}
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold">Domain &amp; lexical signals</h3>
                <LedgerEvidenceList signals={result.signals} />
              </div>

              {result.messageSignals.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold">Message context signals</h3>
                  <LedgerEvidenceList signals={result.messageSignals} />
                </div>
              )}

              <div
                style={{ borderColor: "var(--border-subtle)" }}
                className="space-y-2 pt-4 border-t"
              >
                <h3 className="text-xs font-semibold">Recommended remediation</h3>
                <ul
                  style={{ color: "var(--text-secondary)" }}
                  className="space-y-1.5 text-[13px] list-disc pl-5"
                >
                  {result.remediation.map((step, i) => (
                    <li key={i}>{step}</li>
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
