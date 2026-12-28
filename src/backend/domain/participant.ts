export const MAX_NICKNAME_LENGTH = 10;

/**
 * 참여자 색 10개. 방 인원수가 N이면 앞에서부터 N개를 쓴다.
 * DB(participants.color)에는 key를 저장한다. 순서를 바꾸면 이미 만든 방의 색이 달라진다.
 * 화면에 칠하는 색 값은 frontend/styles/participant-colors.ts에 있다.
 */
export const PARTICIPANT_COLORS = [
  { key: "purple", name: "보라" },
  { key: "orange", name: "주황" },
  { key: "green", name: "초록" },
  { key: "black", name: "검정" },
  { key: "red", name: "빨강" },
  { key: "pink", name: "분홍" },
  { key: "mint", name: "민트" },
  { key: "brown", name: "갈색" },
  { key: "yellow", name: "노랑" },
  { key: "gray", name: "회색" },
] as const;

export type ColorKey = (typeof PARTICIPANT_COLORS)[number]["key"];

export const NICKNAME_TAKEN = "이미 있는 닉네임이에요, 다른 닉네임을 적어 주세요.";
export const COLOR_TAKEN = "방금 다른 사람이 골랐어요, 다른 색을 골라 주세요.";

/** 같은 글자가 기기에 따라 다르게 저장되지 않도록 모양을 맞춘다. */
export function cleanNickname(raw: string) {
  return raw.normalize("NFC").replace(/\s+/g, " ").trim();
}

/** 닉네임이 잘못됐으면 안내를, 괜찮으면 undefined를 돌려준다. */
export function findNicknameError(
  nickname: string,
  others: { nickname: string }[],
) {
  if (!nickname) return "닉네임을 적어 주세요.";
  if (nickname.length > MAX_NICKNAME_LENGTH)
    return `닉네임은 ${MAX_NICKNAME_LENGTH}자까지 쓸 수 있어요.`;
  if (others.some((person) => person.nickname === nickname))
    return NICKNAME_TAKEN;
}

/** 색이 방 인원수 안에 들어야 정원이 지켜진다. */
export function findColorError(
  color: string,
  room: { maxPeople: number; participants: { color: string }[] },
) {
  const roomColors = PARTICIPANT_COLORS.slice(0, room.maxPeople);
  if (!roomColors.some(({ key }) => key === color)) return "색을 골라 주세요.";
  if (room.participants.some((person) => person.color === color))
    return COLOR_TAKEN;
}
