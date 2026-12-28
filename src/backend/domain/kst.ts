// 마감 시각과 "오늘"은 한국 시간으로 다룬다. DB에는 표준시(UTC)로 저장한다.

import { isRealDate } from "./dates";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

const kstFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

/** 예: "2027년 1월 4일 (월) 오후 6:00" */
export function formatKst(iso: string) {
  return kstFormat
    .formatToParts(new Date(iso))
    .map(({ type, value }) => (type === "weekday" ? `(${value})` : value))
    .join("");
}

/** 날짜와 시각을 고르는 칸(datetime-local)에 넣는 값. 예: "2027-01-04T18:00" */
export function toKstDateTime(date: Date) {
  return new Date(date.getTime() + KST_OFFSET_MS).toISOString().slice(0, 16);
}

/** 한국 날짜. 예: "2027-01-04" */
export function toKstDate(date: Date) {
  return toKstDateTime(date).slice(0, 10);
}

/** datetime-local 값("2027-01-05T18:00")을 한국 시간으로 읽는다. */
export function parseKstDateTime(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d$/.exec(value);
  if (!match || !isRealDate(match[1])) return null;
  return new Date(`${value}:00+09:00`);
}
