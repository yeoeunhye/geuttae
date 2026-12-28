import { useEffect, useState } from "react";

type Toast = { id: number; text: string; ms: number };

/** 잠깐 떴다 사라지는 안내. 떠 있을 때 다시 부르면 새 글로 바뀌고 시간을 처음부터 센다. */
export function useToast() {
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.ms);
    return () => clearTimeout(timer);
  }, [toast]);

  function show(text: string, ms = 2000) {
    setToast((previous) => ({ id: (previous?.id ?? 0) + 1, text, ms }));
  }

  return [toast, show] as const;
}
