/** 카톡 안 브라우저면 기기 종류, 아니면 null. 휴대폰이 아니면 다른 브라우저를 열어 줄 수 없다. */
export function readKakaoDevice(): "phone" | "other" | null {
  const agent = navigator.userAgent;
  if (!/KAKAOTALK/i.test(agent)) return null;
  return /iPhone|iPad|iPod|Android/i.test(agent) ? "phone" : "other";
}

/** 카톡 앱에 주소를 넘겨 기본 브라우저로 열게 한다. 카톡이 정식으로 약속한 기능은 아니라 안 열릴 수 있다. */
export function openInDefaultBrowser(url: string) {
  window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;
}
