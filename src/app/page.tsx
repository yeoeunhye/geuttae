import Link from "next/link";
import { Dot } from "./dot";
import { EnterRoom } from "./enter-room";
import { primaryButton } from "./styles";

// 한 주 달력에서 색 점이 하루에 모이는 모습. 서비스가 하는 일을 그림으로 보여 준다.
const WEEK: { day: string; date: number; colors: string[] }[] = [
  { day: "월", date: 11, colors: ["blue"] },
  { day: "화", date: 12, colors: [] },
  { day: "수", date: 13, colors: ["green", "purple"] },
  { day: "목", date: 14, colors: ["red"] },
  { day: "금", date: 15, colors: ["red", "blue", "green", "purple"] },
  { day: "토", date: 16, colors: ["blue", "purple"] },
  { day: "일", date: 17, colors: [] },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-14 pb-[max(2rem,env(safe-area-inset-bottom))] sm:justify-center">
      <h1 className="text-[3.25rem] leading-none font-bold tracking-tight">
        그때
      </h1>
      <p className="mt-4 text-title font-semibold">
        친구들과 다 같이 되는 날을 찾아요.
      </p>

      <div aria-hidden className="-mx-2 mt-10 grid grid-cols-7 text-center">
        {WEEK.map(({ day, date, colors }) => (
          <div key={date} className="flex flex-col items-center">
            <span className="pb-1.5 text-note text-ink-soft">{day}</span>
            <div className="flex w-full flex-col items-center gap-1 border-t border-line px-0.5 pt-2">
              <span className="text-body">{date}</span>
              <span
                className={`grid h-11 w-full place-items-center rounded-lg ${
                  colors.length === 4 ? "bg-pick" : ""
                }`}
              >
                <span className="flex w-7 flex-wrap justify-center gap-1">
                  {colors.map((color) => (
                    <Dot key={color} color={color} size="size-2.5" />
                  ))}
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-9 pt-12 sm:mt-0">
        <Link href="/new" className={primaryButton}>
          방 만들기
        </Link>
        <EnterRoom />
      </div>
    </main>
  );
}
