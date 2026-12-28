import { useState } from "react";
import { copyText } from "@/frontend/lib/copy-text";

export function useCopy() {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");

  async function copy(value: string) {
    setResult((await copyText(value)) ? "copied" : "failed");
  }

  return [result, copy] as const;
}
