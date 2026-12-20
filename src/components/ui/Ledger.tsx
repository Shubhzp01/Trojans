"use client";

import { AlertTriangle, CheckCircle2, Download, Info, ShieldAlert } from "lucide-react";
import type { EvidenceSignal, Severity } from "@/lib/types";
import { Badge, Button, CopyButton, type BadgeTone } from "./Primitives";

export function severityToTone(severity: Severity): BadgeTone {
  switch (severity) {
    case "CRITICAL":
      return "critical";
    case "HIGH":
      return "high";
    case "MEDIUM":
      return "medium";
    case "LOW":
      return "low";
    default:
      return "neutral";
  }
}

export function VerdictBanner({
  eyebrow,
  verdict,
  tone,
  summary,
  copyText,
  exportFilename,
  exportData,
}: {
  eyebrow: string;
  verdict: string;
  tone: "danger" | "warning" | "success";
  summary: string;
  copyText: string;
  exportFilename: string;
  exportData: unknown;
}) {
  const accentColor =
    tone === "danger"
      ? "var(--danger-solid)"
      : tone === "warning"
      ? "var(--warning-solid)"
      : "var(--success-solid)";

  const fgColor =
    tone === "danger"
      ? "var(--danger-fg)"
      : tone === "warning"
      ? "var(--warning-fg)"
      : "var(--success-fg)";

  function handleExport() {
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = exportFilename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      style={{ borderLeftColor: accentColor, borderBottomColor: "var(--border-subtle)" }}
      className="border-l-[3px] border-b pl-4 pb-5 space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div
            style={{ color: "var(--text-muted)" }}
            className="font-mono text-[11px] uppercase tracking-wider"
          >
            {eyebrow}
          </div>
          <h2
            style={{ color: fgColor }}
            className="text-xl sm:text-2xl font-semibold tracking-tight leading-tight"
          >
            {verdict}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <CopyButton text={copyText} label="Copy summary" />
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON
          </Button>
        </div>
      </div>

      <p style={{ color: "var(--text-secondary)" }} className="text-[13px] leading-relaxed">
        {summary}
      </p>
    </div>
  );
}

export function RiskMeter({
  label,
  value,
  inverseDanger = false,
}: {
  label: string;
  value: number;
  inverseDanger?: boolean;
}) {
  const isDanger = inverseDanger ? value >= 60 : value <= 42;
  const isWarn = inverseDanger ? value >= 30 && value < 60 : value > 42 && value < 75;
  const fill = isDanger
    ? "var(--danger-solid)"
    : isWarn
    ? "var(--warning-solid)"
    : "var(--success-solid)";

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span style={{ color: "var(--text-secondary)" }} className="text-xs font-medium">
          {label}
        </span>
        <span
          style={{ color: "var(--text-primary)" }}
          className="font-mono text-sm font-semibold tabular-nums"
        >
          {value}
          <span style={{ color: "var(--text-muted)" }} className="font-normal text-xs">
            {" "}
            / 100
          </span>
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ backgroundColor: "var(--surface-subtle)" }}
        className="h-2 w-full overflow-hidden rounded-full"
      >
        <div
          style={{ width: `${Math.max(2, Math.min(100, value))}%`, backgroundColor: fill }}
          className="h-full rounded-full transition-all duration-300"
        />
      </div>
    </div>
  );
}

export function LedgerEvidenceList({ signals }: { signals: EvidenceSignal[] }) {
  return (
    <div
      style={{ borderColor: "var(--border-subtle)" }}
      className="divide-y rounded-lg border overflow-hidden"
    >
      {signals.map((sig, idx) => {
        const isPass = sig.status === "PASS";
        const isFail = sig.status === "FAIL";
        const tone: BadgeTone = isFail ? "danger" : isPass ? "success" : "warning";
        const iconColor = isFail
          ? "var(--danger-fg)"
          : isPass
          ? "var(--success-fg)"
          : "var(--warning-fg)";

        return (
          <div
            key={sig.id}
            style={{
              backgroundColor: "var(--surface-base)",
              borderColor: "var(--border-subtle)",
            }}
            className="grid grid-cols-[28px_1fr] sm:grid-cols-[32px_1fr_auto] gap-3 px-3.5 py-3 items-start text-xs"
          >
            <span
              style={{ color: "var(--text-muted)" }}
              className="font-mono text-[11px] tabular-nums pt-0.5"
            >
              {String(idx + 1).padStart(2, "0")}
            </span>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {isFail ? (
                  <ShieldAlert
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: iconColor }}
                    aria-hidden="true"
                  />
                ) : isPass ? (
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: iconColor }}
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: iconColor }}
                    aria-hidden="true"
                  />
                )}
                <span style={{ color: "var(--text-primary)" }} className="font-semibold">
                  {sig.label}
                </span>
                <span
                  style={{
                    color: "var(--text-muted)",
                    backgroundColor: "var(--surface-subtle)",
                  }}
                  className="rounded px-1.5 py-0.5 font-mono text-[11px]"
                >
                  {sig.category}
                </span>
              </div>
              <p style={{ color: "var(--text-secondary)" }} className="leading-relaxed">
                {sig.detail}
              </p>
            </div>

            <div className="col-start-2 sm:col-start-auto flex items-center gap-2 sm:flex-col sm:items-end shrink-0">
              <Badge tone={tone}>{sig.status}</Badge>
              {sig.weight !== 0 && (
                <span
                  style={{ color: "var(--text-muted)" }}
                  className="font-mono text-[11px] tabular-nums"
                >
                  {sig.weight > 0 ? `+${sig.weight}` : sig.weight}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function EngineProvenanceNote({
  enriched = false,
  enrichedLabel = "Live intel enriched",
  children,
}: {
  enriched?: boolean;
  enrichedLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      style={{
        backgroundColor: "var(--info-bg)",
        borderColor: "var(--info-border)",
        color: "var(--info-fg)",
      }}
      className="flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-xs"
    >
      <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="leading-relaxed flex-1">
        <span className="font-semibold">
          {enriched ? enrichedLabel : "Deterministic demo engine"}
        </span>
        {children ? <span className="ml-1.5 opacity-90">{children}</span> : null}
      </div>
    </div>
  );
}
