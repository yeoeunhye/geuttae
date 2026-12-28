// 서로 헷갈리는 글자(0과 O, 1과 I와 L)는 뺐다.
export const ROOM_CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const ROOM_CODE_LENGTH = 6;

/** 사람이 입력한 방 코드를 대문자로 맞춘다. 코드 모양이 아니면 null. */
export function normalizeRoomCode(raw: string) {
  const code = raw.trim().toUpperCase();
  return /^[A-Z0-9]{6,}$/.test(code) ? code : null;
}
