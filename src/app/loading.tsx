import { AnalysisSkeleton, SkeletonBlock } from "@/components/ui/Primitives";

export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading workbench">
      <div className="space-y-2 border-b pb-5" style={{ borderColor: "var(--border-subtle)" }}>
        <SkeletonBlock className="h-6 w-48" />
        <SkeletonBlock className="h-4 w-96 max-w-full" />
      </div>
      <AnalysisSkeleton />
    </div>
  );
}
