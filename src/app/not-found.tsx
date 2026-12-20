import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Panel } from "@/components/ui/Primitives";

export default function NotFound() {
  return (
    <Panel className="max-w-lg mx-auto my-12 p-6 text-center space-y-4">
      <div
        style={{
          backgroundColor: "var(--surface-subtle)",
          borderColor: "var(--border-subtle)",
          color: "var(--text-muted)",
        }}
        className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border"
      >
        <FileQuestion className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">Page not found</h1>
        <p style={{ color: "var(--text-secondary)" }} className="text-xs leading-relaxed">
          That route doesn&apos;t exist in the Sentinel console. Return to Threat Triage to pick a
          workbench.
        </p>
      </div>
      <div className="pt-2">
        <Link
          href="/"
          style={{
            backgroundColor: "var(--accent-solid)",
            color: "var(--accent-fg)",
          }}
          className="inline-flex min-h-[40px] items-center rounded-md px-4 text-[13px] font-medium hover:opacity-90 focus-ring"
        >
          Return to Threat Triage
        </Link>
      </div>
    </Panel>
  );
}
