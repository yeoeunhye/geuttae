import { useSyncExternalStore } from "react";
import { buildRoomLink } from "@/frontend/lib/room-links";

const neverChanges = () => () => {};

/** 화면에 보여 줄 방 링크. 서버는 사이트 주소를 몰라서 브라우저에서 앞부분이 채워진다. */
export function useRoomLink(code: string) {
  return useSyncExternalStore(
    neverChanges,
    () => buildRoomLink(code),
    () => `/r/${code}`,
  );
}
