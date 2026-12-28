// 방 만들기 입력 규칙. 화면을 거치지 않은 요청도 올 수 있어서 서버에서 반드시 다시 확인한다.

import { formatDay, isRealDate } from "./dates";
import { parseKstDateTime, toKstDate } from "./kst";

export const MIN_PEOPLE = 2;
export const MAX_PEOPLE = 10;
export const MAX_ROOM_NAME_LENGTH = 30;
export const MAX_MEMO_LENGTH = 200;
const MAX_RANGE_DAYS = 366;

const DAY_MS = 24 * 60 * 60 * 1000;

export type RoomInput = {
  name: string;
  /** 안 적었으면 null */
  memo: string | null;
  maxPeople: number;
  startDate: string;
  endDate: string;
  isAnonymous: boolean;
  splitHalfDay: boolean;
  deadlineAt: string;
};

export type RoomField =
  | "name"
  | "memo"
  | "maxPeople"
  | "startDate"
  | "endDate"
  | "identity"
  | "unit"
  | "deadline";

export type RoomInputErrors = Partial<Record<RoomField, string>>;

/** 폼으로 보내면 줄바꿈이 두 글자(\r\n)로 바뀐다. 화면에서 센 글자 수와 맞춘다. */
export function cleanMemo(raw: string) {
  return raw.replace(/\r\n?/g, "\n").trim();
}

export function findMemoError(memo: string) {
  if (memo.length > MAX_MEMO_LENGTH)
    return `메모는 ${MAX_MEMO_LENGTH}자까지 쓸 수 있어요.`;
}

/** 마감은 날짜 범위의 마지막 날 밤 11시 59분까지다. 방을 만들 때와 마감을 바꿀 때 함께 쓴다. */
export function checkDeadline(
  value: string,
  /** 마지막 날을 아직 제대로 고르지 않았으면 null */
  endDate: string | null,
  now: Date,
): { ok: true; deadline: Date } | { ok: false; message: string } {
  const deadline = parseKstDateTime(value.trim());
  if (!deadline)
    return { ok: false, message: "날짜와 시각을 모두 골라 주세요." };
  if (deadline <= now)
    return { ok: false, message: "지금보다 늦은 시각을 골라 주세요." };
  if (endDate !== null && toKstDate(deadline) > endDate)
    return { ok: false, message: `${formatDay(endDate)}까지 고를 수 있어요.` };
  return { ok: true, deadline };
}

/** fields는 화면에서 적은 글자 그대로다. */
export function checkRoomInput(
  fields: Record<RoomField, string>,
  now: Date,
): { ok: true; data: RoomInput } | { ok: false; errors: RoomInputErrors } {
  const errors: RoomInputErrors = {};

  const name = fields.name.trim();
  if (!name) errors.name = "방 이름을 적어 주세요.";
  else if (name.length > MAX_ROOM_NAME_LENGTH)
    errors.name = `방 이름은 ${MAX_ROOM_NAME_LENGTH}자까지 쓸 수 있어요.`;

  const memo = cleanMemo(fields.memo);
  const memoError = findMemoError(memo);
  if (memoError) errors.memo = memoError;

  const maxPeople = Number(fields.maxPeople.trim());
  if (
    !Number.isInteger(maxPeople) ||
    maxPeople < MIN_PEOPLE ||
    maxPeople > MAX_PEOPLE
  )
    errors.maxPeople = `인원은 ${MIN_PEOPLE}명부터 ${MAX_PEOPLE}명까지 고를 수 있어요.`;

  const today = toKstDate(now);
  const startDate = fields.startDate.trim();
  const endDate = fields.endDate.trim();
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

  const identity = fields.identity.trim();
  if (identity !== "named" && identity !== "anonymous")
    errors.identity = "닉네임 공개와 익명 중 하나를 골라 주세요.";

  const unit = fields.unit.trim();
  if (unit !== "day" && unit !== "half")
    errors.unit = "날짜를 고르는 단위를 골라 주세요.";

  const datesOk = !errors.startDate && !errors.endDate;
  const deadline = checkDeadline(
    fields.deadline,
    datesOk ? endDate : null,
    now,
  );
  if (!deadline.ok) errors.deadline = deadline.message;

  if (Object.keys(errors).length > 0 || !deadline.ok)
    return { ok: false, errors };

  return {
    ok: true,
    data: {
      name,
      memo: memo || null,
      maxPeople,
      startDate,
      endDate,
      isAnonymous: identity === "anonymous",
      splitHalfDay: unit === "half",
      deadlineAt: deadline.deadline.toISOString(),
    },
  };
}
