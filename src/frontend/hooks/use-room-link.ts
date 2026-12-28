import { useSyncExternalStore } from "react";
import { buildRoomLink } from "@/frontend/lib/room-links";
import { SITE_ORIGIN } from "@/frontend/lib/site-origin";

const neverChanges = () => () => {};

/** 화면에 보여 줄 방 링크. 서버는 지금 열려 있는 주소를 몰라서, 사이트 주소를 정하지 않았으면 브라우저에서 앞부분이 채워진다. */
export function useRoomLink(code: string) {
  return useSyncExternalStore(
    neverChanges,
    () => buildRoomLink(code),
    () => `${SITE_ORIGIN ?? ""}/r/${code}`,
  );
}
