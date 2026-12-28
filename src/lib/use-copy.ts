import { useState } from "react";

export function useCopy() {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setResult("copied");
    } catch {
      // https나 localhost가 아니면 브라우저가 복사를 막는다.
      setResult("failed");
    }
  }

  return [result, copy] as const;
}
