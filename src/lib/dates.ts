// 날짜는 "2027-01-10" 같은 글자로만 다룬다. 기기의 시간대에 따라 하루가 밀리지 않게 하기 위해서다.

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** "2027-02-30"처럼 형식만 맞고 없는 날짜는 걸러 낸다. */
export function isRealDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

/** 0이 일요일 */
export function weekdayOf(date: string) {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

/** 예: "1월 10일 (일)" */
export function formatDay(date: string) {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일 (${WEEKDAYS[weekdayOf(date)]})`;
}

export type MonthPage = {
  /** 예: "2027년 1월" */
  title: string;
  dates: string[];
};

/** 시작일부터 종료일까지를 달별로 나눈다. 범위 밖 날짜는 들어가지 않는다. */
export function splitIntoMonths(startDate: string, endDate: string) {
  const pages: MonthPage[] = [];
  const cursor = new Date(`${startDate}T00:00:00Z`);
  for (;;) {
    const date = cursor.toISOString().slice(0, 10);
    if (date > endDate) return pages;
    const title = `${cursor.getUTCFullYear()}년 ${cursor.getUTCMonth() + 1}월`;
    if (pages.at(-1)?.title !== title) pages.push({ title, dates: [] });
    pages.at(-1)?.dates.push(date);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
}
