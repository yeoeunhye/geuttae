import { SITE_ORIGIN } from "./site-origin";

// 수정 링크의 토큰은 주소의 # 뒤에 둔다. # 뒤는 서버로 전송되지 않아 접속 기록에 남지 않는다.

/** 친구에게 보내는 링크. 토큰이 들어 있지 않다. */
export function buildRoomLink(code: string) {
  return `${SITE_ORIGIN ?? window.location.origin}/r/${code}`;
}

export function buildEditLink(code: string, token: string) {
  return `${buildRoomLink(code)}#me=${token}`;
}

export function readLinkToken() {
  return new URLSearchParams(window.location.hash.slice(1)).get("me");
}

/** 주소창에 토큰이 남아 있으면 주소를 공유할 때 새어 나가므로 지운다. */
export function clearLinkToken() {
  window.history.replaceState(
    null,
    "",
    window.location.pathname + window.location.search,
  );
}
