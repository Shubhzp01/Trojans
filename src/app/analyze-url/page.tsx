"use client";

import { useUiFlag } from "@/components/UiContext";
import { UrlForensicsV2 } from "@/components/v2/UrlForensicsV2";
import ClassicAnalyzeUrl from "@/components/classic/ClassicAnalyzeUrl";

export default function AnalyzeUrlPage() {
  const { uiMode } = useUiFlag();
  return uiMode === "classic" ? <ClassicAnalyzeUrl /> : <UrlForensicsV2 />;
}
