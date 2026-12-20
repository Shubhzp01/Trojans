"use client";

import { Sparkles } from "lucide-react";
import { useUiFlag } from "@/components/UiContext";

export function ClassicTogglePill() {
  const { setUiMode } = useUiFlag();
  return (
    <button
      type="button"
      onClick={() => setUiMode("v2")}
      data-testid="switch-to-v2"
      className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-[#0c1017]/95 px-3.5 py-2 text-xs font-medium text-sky-300 shadow-lg hover:bg-[#161e2b] focus-ring transition-colors"
    >
      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      Try redesigned UI (v2)
    </button>
  );
}
