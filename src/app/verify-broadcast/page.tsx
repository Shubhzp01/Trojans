"use client";

import { useUiFlag } from "@/components/UiContext";
import { BroadcastVerifierV2 } from "@/components/v2/BroadcastVerifierV2";
import ClassicVerifyBroadcast from "@/components/classic/ClassicVerifyBroadcast";

export default function VerifyBroadcastPage() {
  const { uiMode } = useUiFlag();
  return uiMode === "classic" ? <ClassicVerifyBroadcast /> : <BroadcastVerifierV2 />;
}
