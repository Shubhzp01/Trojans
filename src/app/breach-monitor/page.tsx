"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  DatabaseZap,
  Search,
  UserCheck,
  UserX,
} from "lucide-react";
import type { BreachSearchResult, ImpersonationAccount } from "@/lib/types";
import {
  ExportDossierButton,
  InfoBanner,
  ScoreBar,
  severityBadgeClass,
} from "@/components/SecurityWidgets";

const SAMPLE_IDENTIFIERS = [
  "elena.vance@civildef.gov",
  "director.kessler@treasury.gov",
  "@aegis_cmd",
  "citizen.ops@metrogrid.org",
];

export default function BreachMonitorPage() {
  const [query, setQuery] = useState(SAMPLE_IDENTIFIERS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BreachSearchResult | null>(null);
  const [completedPlaybook, setCompletedPlaybook] = useState<Record<string, boolean>>({});

  async function runSearch(targetQuery: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze/breach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: targetQuery }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Lookup failed.");
      } else {
        setResult(data);
        setCompletedPlaybook({});
      }
    } catch {
      setError("Network error while querying breach & impersonation intelligence.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runSearch(query);
  }

  function requestTakedown(impId: string) {
    if (!result) return;
    const updated: ImpersonationAccount[] = result.impersonators.map((imp) =>
      imp.id === impId ? { ...imp, status: "TAKEDOWN_REQUESTED" } : imp
    );
    setResult({ ...result, impersonators: updated });
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f2633] pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-white">
          Exposure &amp; Clones
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Check email addresses, domains, or handles against breach dumps and detect lookalike
          impersonation accounts.
        </p>
      </div>

      <InfoBanner>
        Try curated profiles like <code className="text-cyan-300">elena.vance@civildef.gov</code>{" "}
        or <code className="text-cyan-300">director.kessler@treasury.gov</code>, or enter any
        custom email, domain, or social handle.
      </InfoBanner>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter email, domain, or @handle..."
            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-mono text-slate-100 focus:border-rose-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-50 transition-colors"
          >
            <Search className="h-4 w-4" />
            {loading ? "SCANNING LEAKS..." : "SCAN EXPOSURE & CLONES"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-mono text-slate-500">QUICK TARGETS:</span>
          {SAMPLE_IDENTIFIERS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setQuery(sample);
                runSearch(sample);
              }}
              className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-mono text-slate-300 hover:border-rose-500/50 hover:text-rose-300 transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}
      </form>

      {result && (
        <div className="space-y-6">
          {/* Summary Bar */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`rounded border px-2.5 py-1 font-mono text-xs font-bold ${severityBadgeClass(
                    result.riskLevel
                  )}`}
                >
                  {result.riskLevel} EXPOSURE
                </span>
                <div>
                  <div className="text-sm font-mono font-semibold text-slate-100">
                    {result.query}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Target Type: {result.queryType} &bull; {result.breaches.length} Breach(es) &bull;{" "}
                    {result.impersonators.length} Impersonator(s)
                  </div>
                </div>
              </div>
              <ExportDossierButton
                filename={`breach-dossier-${Date.now()}.json`}
                data={result}
              />
            </div>

            <ScoreBar label="Identity Exposure Risk" value={result.exposureScore} inverseDanger />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Breaches */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-rose-300">
                <DatabaseZap className="h-4 w-4" />
                EXPOSED BREACH RECORDS ({result.breaches.length})
              </div>
              {result.breaches.length === 0 ? (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/15 p-4 text-xs text-emerald-300">
                  No known credential dumps found for this identifier.
                </div>
              ) : (
                <div className="space-y-3">
                  {result.breaches.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-100">{b.breachName}</span>
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${severityBadgeClass(
                            b.severity
                          )}`}
                        >
                          {b.severity}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Date: <span className="font-mono text-slate-300">{b.breachDate}</span>{" "}
                        &bull; Attribution: <span className="text-rose-300">{b.attribution}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {b.exposedFields.map((f) => (
                          <span
                            key={f}
                            className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                      <div className="rounded bg-slate-900 p-2 font-mono text-[11px] text-slate-400 break-all">
                        Sample: {b.maskedSample}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Impersonators */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
                <UserX className="h-4 w-4" />
                DETECTED IMPERSONATION ACCOUNTS ({result.impersonators.length})
              </div>
              <div className="space-y-3">
                {result.impersonators.map((imp) => (
                  <div
                    key={imp.id}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-amber-300">{imp.handle}</span>
                        <span className="ml-2 text-slate-400">({imp.platform})</span>
                      </div>
                      <span className="font-mono text-[11px] text-rose-300">
                        {imp.similarityScore}% Match
                      </span>
                    </div>
                    <div className="text-slate-200 font-medium">{imp.displayName}</div>
                    <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-400">
                      {imp.indicators.map((ind, idx) => (
                        <li key={idx}>{ind}</li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between pt-1">
                      <span
                        className={`font-mono text-[10px] font-bold ${
                          imp.status === "TAKEDOWN_REQUESTED"
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      >
                        STATUS: {imp.status}
                      </span>
                      {imp.status === "ACTIVE_IMPERSONATOR" && (
                        <button
                          type="button"
                          onClick={() => requestTakedown(imp.id)}
                          className="rounded-md border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors"
                        >
                          Issue Takedown Notice
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Remediation Playbook */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
              <AlertTriangle className="h-4 w-4" />
              IDENTITY CONTAINMENT &amp; ROTATION PLAYBOOK
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {result.remediationPlaybook.map((item) => {
                const done = Boolean(completedPlaybook[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setCompletedPlaybook((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className={`text-left rounded-lg border p-3.5 transition-all ${
                      done
                        ? "border-emerald-500/40 bg-emerald-950/20"
                        : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-[10px] font-bold text-cyan-300">
                        {item.priority}
                      </span>
                      {done && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                    </div>
                    <div className="text-xs font-semibold text-slate-100">{item.title}</div>
                    <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
