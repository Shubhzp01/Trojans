"use client";

import { AlertTriangle, CheckCircle2, Download, Info, ShieldAlert } from "lucide-react";
import type { EvidenceSignal, Severity } from "@/lib/types";

export function severityBadgeClass(severity: Severity): string {
  switch (severity) {
    case "CRITICAL":
      return "border-rose-500/40 bg-rose-500/15 text-rose-300";
    case "HIGH":
      return "border-orange-500/40 bg-orange-500/15 text-orange-300";
    case "MEDIUM":
      return "border-amber-500/40 bg-amber-500/15 text-amber-300";
    case "LOW":
      return "border-cyan-500/40 bg-cyan-500/15 text-cyan-300";
    default:
      return "border-slate-600/40 bg-slate-700/20 text-slate-300";
  }
}

export function SignalList({ signals }: { signals: EvidenceSignal[] }) {
  return (
    <div className="space-y-2.5">
      {signals.map((sig) => {
        const isPass = sig.status === "PASS";
        const isFail = sig.status === "FAIL";
        return (
          <div
            key={sig.id}
            className={`rounded-lg border p-3 text-xs ${
              isFail
                ? "border-rose-500/30 bg-rose-950/20"
                : isPass
                ? "border-emerald-500/30 bg-emerald-950/15"
                : "border-amber-500/30 bg-amber-950/15"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 font-semibold text-slate-100">
                {isFail ? (
                  <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
                ) : isPass ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                )}
                <span>{sig.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  {sig.category}
                </span>
                <span
                  className={`font-mono text-[10px] font-bold ${
                    isFail ? "text-rose-300" : isPass ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  {sig.status}
                </span>
              </div>
            </div>
            <p className="text-slate-300 leading-relaxed pl-6">{sig.detail}</p>
          </div>
        );
      })}
    </div>
  );
}

export function ScoreBar({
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
  const barColor = isDanger ? "bg-rose-500" : isWarn ? "bg-amber-400" : "bg-emerald-400";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400 font-medium">{label}</span>
        <span className="font-mono font-bold text-slate-100">{value} / 100</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full transition-all duration-500 ${barColor}`}
          style={{ width: `${Math.max(4, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

export function ExportDossierButton({
  filename,
  data,
}: {
  filename: string;
  data: unknown;
}) {
  function handleExport() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors"
    >
      <Download className="h-3.5 w-3.5" />
      Export Dossier (JSON)
    </button>
  );
}

export function InfoBanner({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-cyan-500/25 bg-cyan-950/20 p-3 text-xs text-cyan-200/90">
      <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}
