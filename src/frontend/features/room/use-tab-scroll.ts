import { useLayoutEffect, useRef } from "react";
import type { Tab } from "./tab-bar";

/** 탭마다 보던 자리를 기억했다가 돌아오면 그 자리부터 보여 준다. */
export function useTabScroll(tab: Tab) {
  const positions = useRef<Partial<Record<Tab, number>>>({});
  useLayoutEffect(() => {
    const saved = positions.current;
    window.scrollTo(0, saved[tab] ?? 0);
    const remember = () => {
      saved[tab] = window.scrollY;
    };
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [tab]);
}
