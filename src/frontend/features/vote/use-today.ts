import { useSyncExternalStore } from "react";
import { toKstDate } from "@/backend/domain/kst";

/**
 * 달력에 동그라미로 표시할 오늘(한국 날짜). 모양에만 쓰고, 마감 판단은 서버가 한다.
 * 서버에서 미리 그린 화면에는 표시하지 않는다.
 */
export function useToday() {
  return useSyncExternalStore(
    () => () => {},
    () => toKstDate(new Date()),
    () => null,
  );
}
