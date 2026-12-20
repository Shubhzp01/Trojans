"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button, Panel } from "@/components/ui/Primitives";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Panel className="max-w-lg mx-auto my-12 p-6 text-center space-y-4">
      <div
        style={{
          backgroundColor: "var(--danger-bg)",
          borderColor: "var(--danger-border)",
          color: "var(--danger-fg)",
        }}
        className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border"
      >
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">Something interrupted this workbench</h1>
        <p style={{ color: "var(--text-secondary)" }} className="text-xs leading-relaxed">
          {error.message || "An unexpected client error occurred while rendering this view."}
        </p>
      </div>
      <div className="flex items-center justify-center gap-2.5 pt-2">
        <Button variant="primary" onClick={reset}>
          Try again
        </Button>
        <Link
          href="/"
          style={{
            borderColor: "var(--border-control)",
            color: "var(--text-primary)",
          }}
          className="inline-flex min-h-[38px] items-center rounded-md border px-3.5 text-[13px] font-medium focus-ring"
        >
          Back to Threat Triage
        </Link>
      </div>
    </Panel>
  );
}
