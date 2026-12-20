"use client";

import { useUiFlag } from "@/components/UiContext";
import { ExposureMonitorV2 } from "@/components/v2/ExposureMonitorV2";
import ClassicBreachMonitor from "@/components/classic/ClassicBreachMonitor";

export default function BreachMonitorPage() {
  const { uiMode } = useUiFlag();
  return uiMode === "classic" ? <ClassicBreachMonitor /> : <ExposureMonitorV2 />;
}
