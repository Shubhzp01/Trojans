"use client";

import { useUiFlag } from "@/components/UiContext";
import { ThreatTriageV2 } from "@/components/v2/ThreatTriageV2";
import ClassicHome from "@/components/classic/ClassicHome";

export default function HomePage() {
  const { uiMode } = useUiFlag();
  return uiMode === "classic" ? <ClassicHome /> : <ThreatTriageV2 />;
}
