// 재입장용 토큰을 브라우저에 방별로 보관한다.
// 수정 링크의 토큰은 주소의 # 뒤에 둔다. # 뒤는 서버로 전송되지 않아 접속 기록에 남지 않는다.

const storageKey = (code: string) => `geuttae:token:${code}`;

export function readSavedToken(code: string) {
  try {
    return localStorage.getItem(storageKey(code));
  } catch {
    return null; // 저장소를 막아 둔 브라우저
  }
}

export function saveToken(code: string, token: string) {
  try {
    localStorage.setItem(storageKey(code), token);
  } catch {
    // 저장하지 못해도 지금 화면에서는 계속 쓸 수 있다.
  }
}

export function removeSavedToken(code: string) {
  try {
    localStorage.removeItem(storageKey(code));
  } catch {
    // 저장소를 막아 둔 브라우저라면 지울 것도 없다.
  }
}

export function buildEditLink(code: string, token: string) {
  return `${window.location.origin}/r/${code}#me=${token}`;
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
