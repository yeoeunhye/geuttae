// 방 만들기 입력값 검사. 화면을 거치지 않은 요청도 올 수 있어서 서버에서 반드시 다시 확인한다.

import { isRealDate } from "@/lib/dates";

export const MIN_PEOPLE = 2;
export const MAX_PEOPLE = 10;
export const MAX_ROOM_NAME_LENGTH = 30;
const MAX_RANGE_DAYS = 366;

const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export type RoomInput = {
  name: string;
  maxPeople: number;
  startDate: string;
  endDate: string;
  isAnonymous: boolean;
  splitHalfDay: boolean;
  deadlineAt: string;
};

export type RoomField =
  | "name"
  | "maxPeople"
  | "startDate"
  | "endDate"
  | "identity"
  | "unit"
  | "deadline";

export type RoomInputErrors = Partial<Record<RoomField, string>>;

/** datetime-local 값("2027-01-05T18:00")을 한국 시간으로 읽는다. */
function parseKstDateTime(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d$/.exec(value);
  if (!match || !isRealDate(match[1])) return null;
  return new Date(`${value}:00+09:00`);
}

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function parseRoomInput(
  formData: FormData,
  now: Date,
): { ok: true; data: RoomInput } | { ok: false; errors: RoomInputErrors } {
  const errors: RoomInputErrors = {};

  const name = text(formData, "name");
  if (!name) errors.name = "방 이름을 적어 주세요.";
  else if (name.length > MAX_ROOM_NAME_LENGTH)
    errors.name = `방 이름은 ${MAX_ROOM_NAME_LENGTH}자까지 쓸 수 있어요.`;

  const maxPeople = Number(text(formData, "maxPeople"));
  if (
    !Number.isInteger(maxPeople) ||
    maxPeople < MIN_PEOPLE ||
    maxPeople > MAX_PEOPLE
  )
    errors.maxPeople = `인원은 ${MIN_PEOPLE}명부터 ${MAX_PEOPLE}명까지 고를 수 있어요.`;

  const today = new Date(now.getTime() + KST_OFFSET_MS)
    .toISOString()
    .slice(0, 10);
  const startDate = text(formData, "startDate");
  const endDate = text(formData, "endDate");
  if (!isRealDate(startDate)) errors.startDate = "시작일을 골라 주세요.";
  else if (startDate < today)
    errors.startDate = "시작일은 오늘부터 고를 수 있어요.";
  if (!isRealDate(endDate)) errors.endDate = "종료일을 골라 주세요.";
  else if (isRealDate(startDate)) {
    const days = (Date.parse(endDate) - Date.parse(startDate)) / DAY_MS + 1;
    if (days < 1) errors.endDate = "종료일을 시작일과 같거나 늦게 골라 주세요.";
    else if (days > MAX_RANGE_DAYS)
      errors.endDate = "날짜 범위는 1년까지 고를 수 있어요.";
  }

  const identity = text(formData, "identity");
  if (identity !== "named" && identity !== "anonymous")
    errors.identity = "닉네임 공개와 익명 중 하나를 골라 주세요.";

  const unit = text(formData, "unit");
  if (unit !== "day" && unit !== "half")
    errors.unit = "날짜를 고르는 단위를 골라 주세요.";

  const deadline = parseKstDateTime(text(formData, "deadline"));
  if (!deadline) errors.deadline = "마감 날짜와 시각을 모두 골라 주세요.";
  else if (deadline <= now)
    errors.deadline = "마감 시각을 지금보다 늦게 골라 주세요.";

  if (Object.keys(errors).length > 0 || !deadline) return { ok: false, errors };

  return {
    ok: true,
    data: {
      name,
      maxPeople,
      startDate,
      endDate,
      isAnonymous: identity === "anonymous",
      splitHalfDay: unit === "half",
      deadlineAt: deadline.toISOString(),
    },
  };
}
