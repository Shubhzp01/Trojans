"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Eraser,
  Search,
  ShieldAlert,
  UserX,
} from "lucide-react";
import type { BreachSearchResult, ImpersonationAccount } from "@/lib/types";
import {
  AnalysisSkeleton,
  Badge,
  Button,
  CopyButton,
  EmptyState,
  Field,
  Input,
  Panel,
} from "@/components/ui/Primitives";
import {
  EngineProvenanceNote,
  RiskMeter,
  VerdictBanner,
  severityToTone,
} from "@/components/ui/Ledger";
import { useToast } from "@/components/ui/ToastProvider";

const SAMPLE_IDENTIFIERS = [
  "elena.vance@civildef.gov",
  "director.kessler@treasury.gov",
  "@aegis_cmd",
  "citizen.ops@metrogrid.org",
];

function plural(count: number, singular: string, pluralWord?: string): string {
  return `${count} ${count === 1 ? singular : pluralWord ?? `${singular}s`}`;
}

export function ExposureMonitorV2() {
  const { pushToast } = useToast();
  const [query, setQuery] = useState(SAMPLE_IDENTIFIERS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [result, setResult] = useState<BreachSearchResult | null>(null);
  const [completedPlaybook, setCompletedPlaybook] = useState<Record<string, boolean>>({});

  async function runSearch(targetQuery: string) {
    const trimmed = targetQuery.trim();
    if (trimmed.length < 3) {
      setFieldError("Enter at least 3 characters (email, domain, or @handle).");
      return;
    }
    if (trimmed.length > 256) {
      setFieldError("Identifier must be 256 characters or fewer.");
      return;
    }

    setFieldError(null);
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/analyze/breach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Unable to scan exposure records.");
      } else {
        setResult(data);
        setCompletedPlaybook({});
      }
    } catch {
      setError("Network error while querying breach & impersonation records. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  // Support 1-click handoff from Threat Triage
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q");
      if (q && q.trim().length >= 3) {
        setQuery(q.trim());
        void runSearch(q.trim());
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runSearch(query);
  }

  function requestTakedown(imp: ImpersonationAccount) {
    if (!result) return;
    const prevStatus = imp.status;
    setResult({
      ...result,
      impersonators: result.impersonators.map((row) =>
        row.id === imp.id ? { ...row, status: "TAKEDOWN_REQUESTED" } : row
      ),
    });
    pushToast({
      title: `Takedown notice queued for ${imp.handle}`,
      description: `${imp.platform} attestation drafted locally.`,
      tone: "success",
      onUndo: () => {
        setResult((current) =>
          current
            ? {
                ...current,
                impersonators: current.impersonators.map((row) =>
                  row.id === imp.id ? { ...row, status: prevStatus } : row
                ),
              }
            : current
        );
      },
    });
  }

  const verdictTone =
    result?.riskLevel === "CRITICAL" || result?.riskLevel === "HIGH"
      ? "danger"
      : result?.riskLevel === "MEDIUM"
      ? "warning"
      : "success";

  return (
    <div className="space-y-6">
      <div
        style={{ borderColor: "var(--border-subtle)" }}
        className="space-y-1 border-b pb-5"
      >
        <h1 className="text-xl font-semibold tracking-tight">Exposure &amp; Clones</h1>
        <p style={{ color: "var(--text-secondary)" }} className="text-[13px] max-w-2xl">
          Scan email addresses, domains, or handles for leaked credential records and lookalike
          impersonation accounts, then track containment steps.
        </p>
      </div>

      <EngineProvenanceNote>
        Curated profiles (<code>elena.vance@civildef.gov</code>,{" "}
        <code>director.kessler@treasury.gov</code>) return fixture dumps; custom inputs generate
        deterministic demo assessments.
      </EngineProvenanceNote>

      <Panel className="p-5 space-y-4">
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <Field
            id="em-query"
            label="Email, domain, or social handle"
            required
            charCount={query.length}
            maxLength={256}
            error={fieldError}
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Input
                id="em-query"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (fieldError) setFieldError(null);
                }}
                maxLength={256}
                hasError={Boolean(fieldError)}
                aria-describedby={fieldError ? "em-query-error" : undefined}
                placeholder="name@agency.gov, domain.org, or @handle"
                className="font-mono flex-1"
              />
              <div className="flex items-center gap-2 shrink-0">
                <Button type="submit" variant="primary" size="lg" loading={loading} className="flex-1 sm:flex-none">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  {loading ? "Scanning..." : "Scan exposure"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  aria-label="Clear identifier"
                  onClick={() => {
                    setQuery("");
                    setFieldError(null);
                    setError(null);
                    setResult(null);
                  }}
                >
                  <Eraser className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </Field>
        </form>

        <div className="space-y-2 pt-1">
          <div style={{ color: "var(--text-muted)" }} className="text-xs font-medium">
            Quick targets
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_IDENTIFIERS.map((sample) => (
              <Button
                key={sample}
                variant="secondary"
                size="sm"
                className="font-mono"
                onClick={() => {
                  setQuery(sample);
                  void runSearch(sample);
                }}
              >
                {sample}
              </Button>
            ))}
          </div>
        </div>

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
      </Panel>

      <div aria-live="polite">
        {loading ? (
          <AnalysisSkeleton />
        ) : !result ? (
          <Panel className="min-h-[260px] flex items-center justify-center">
            <EmptyState
              icon={<ShieldAlert className="h-5 w-5" aria-hidden="true" />}
              title="Ready to scan an identifier"
              description="Select a quick target or enter an email, domain, or handle above to view breach exposure and lookalike accounts."
            />
          </Panel>
        ) : (
          <div className="space-y-6 animate-fade-up">
            <Panel className="p-5 sm:p-6 space-y-5">
              <VerdictBanner
                eyebrow={`Target type: ${result.queryType} · ${result.query}`}
                verdict={`${result.riskLevel} exposure`}
                tone={verdictTone}
                summary={`Found ${plural(result.breaches.length, "breach", "breaches")} and ${plural(
                  result.impersonators.length,
                  "impersonator"
                )} for ${result.query}.`}
                copyText={`Sentinel Exposure Report for ${result.query}: ${result.riskLevel} (${result.exposureScore}/100) — ${plural(result.breaches.length, "breach", "breaches")}, ${plural(result.impersonators.length, "impersonator")}.`}
                exportFilename={`exposure-dossier-${Date.now()}.json`}
                exportData={result}
              />

              <RiskMeter
                label="Identity exposure score"
                value={result.exposureScore}
                inverseDanger
              />
            </Panel>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
              {/* Breaches */}
              <Panel className="overflow-hidden">
                <div
                  style={{ borderColor: "var(--border-subtle)" }}
                  className="px-5 py-3.5 border-b flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Database className="h-4 w-4" style={{ color: "var(--danger-fg)" }} aria-hidden="true" />
                    Breach records
                  </div>
                  <Badge tone={result.breaches.length > 0 ? "danger" : "success"}>
                    {result.breaches.length}
                  </Badge>
                </div>

                {result.breaches.length === 0 ? (
                  <EmptyState
                    icon={<CheckCircle2 className="h-5 w-5" style={{ color: "var(--success-fg)" }} aria-hidden="true" />}
                    title="No known dumps found"
                    description="This identifier did not match any known breach mirror in the current dataset."
                  />
                ) : (
                  <div style={{ borderColor: "var(--border-subtle)" }} className="divide-y">
                    {result.breaches.map((b) => (
                      <div
                        key={b.id}
                        style={{ borderColor: "var(--border-subtle)" }}
                        className="p-5 space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[13.5px] font-semibold leading-snug">
                            {b.breachName}
                          </h3>
                          <Badge tone={severityToTone(b.severity)}>{b.severity}</Badge>
                        </div>

                        <div style={{ color: "var(--text-muted)" }} className="text-xs">
                          <span className="font-mono tabular-nums">{b.breachDate}</span> &middot;{" "}
                          {b.attribution}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {b.exposedFields.map((field) => (
                            <Badge key={field} tone="neutral">
                              {field}
                            </Badge>
                          ))}
                        </div>

                        <div
                          style={{
                            backgroundColor: "var(--surface-canvas)",
                            borderColor: "var(--border-subtle)",
                          }}
                          className="rounded-md border p-2.5 flex items-center justify-between gap-2"
                        >
                          <code
                            style={{ color: "var(--text-secondary)" }}
                            className="text-[11px] break-all"
                          >
                            {b.maskedSample}
                          </code>
                          <CopyButton text={b.maskedSample} label="Copy" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>

              {/* Impersonators */}
              <Panel className="overflow-hidden">
                <div
                  style={{ borderColor: "var(--border-subtle)" }}
                  className="px-5 py-3.5 border-b flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <UserX className="h-4 w-4" style={{ color: "var(--warning-fg)" }} aria-hidden="true" />
                    Impersonation accounts
                  </div>
                  <Badge tone={result.impersonators.length > 0 ? "warning" : "success"}>
                    {result.impersonators.length}
                  </Badge>
                </div>

                {result.impersonators.length === 0 ? (
                  <EmptyState
                    icon={<CheckCircle2 className="h-5 w-5" style={{ color: "var(--success-fg)" }} aria-hidden="true" />}
                    title="No lookalike accounts flagged"
                    description="No high-similarity impersonators matched this profile."
                  />
                ) : (
                  <div style={{ borderColor: "var(--border-subtle)" }} className="divide-y">
                    {result.impersonators.map((imp) => (
                      <div
                        key={imp.id}
                        style={{ borderColor: "var(--border-subtle)" }}
                        className="p-5 space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-mono text-[13px] font-semibold break-all">
                              {imp.handle}
                            </div>
                            <div style={{ color: "var(--text-muted)" }} className="text-xs">
                              {imp.displayName} &middot; {imp.platform}
                            </div>
                          </div>
                          <Badge tone="warning">{imp.similarityScore}% match</Badge>
                        </div>

                        <ul
                          style={{ color: "var(--text-secondary)" }}
                          className="list-disc pl-4 space-y-1 text-xs"
                        >
                          {imp.indicators.map((ind, idx) => (
                            <li key={idx}>{ind}</li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                          <Badge
                            tone={imp.status === "TAKEDOWN_REQUESTED" ? "success" : "danger"}
                          >
                            {imp.status === "TAKEDOWN_REQUESTED"
                              ? "Takedown queued"
                              : "Active impersonator"}
                          </Badge>
                          {imp.status === "ACTIVE_IMPERSONATOR" && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => requestTakedown(imp)}
                            >
                              Issue takedown notice
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </div>

            {/* Playbook */}
            <Panel className="p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold">Containment playbook</h3>
                <span style={{ color: "var(--text-muted)" }} className="font-mono text-[11px]">
                  {Object.values(completedPlaybook).filter(Boolean).length}/
                  {result.remediationPlaybook.length} complete
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {result.remediationPlaybook.map((item) => {
                  const done = Boolean(completedPlaybook[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={done}
                      onClick={() =>
                        setCompletedPlaybook((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      style={{
                        backgroundColor: done ? "var(--success-bg)" : "var(--surface-canvas)",
                        borderColor: done ? "var(--success-border)" : "var(--border-subtle)",
                      }}
                      className="text-left rounded-md border p-4 space-y-1.5 hover:opacity-90 focus-ring transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone={done ? "success" : item.priority === "IMMEDIATE" ? "danger" : "info"}>
                          {done ? "Done" : item.priority}
                        </Badge>
                        {done && (
                          <CheckCircle2
                            className="h-4 w-4"
                            style={{ color: "var(--success-fg)" }}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="text-[13px] font-semibold leading-snug">{item.title}</div>
                      <p
                        style={{ color: "var(--text-secondary)" }}
                        className="text-xs leading-relaxed"
                      >
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </Panel>
          </div>
        )}
      </div>
    </div>
  );
}
