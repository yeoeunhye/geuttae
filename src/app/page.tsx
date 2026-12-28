import Link from "next/link";
import { Dot } from "./dot";
import { EnterRoom } from "./enter-room";
import { AwardBadge } from "./icons";
import { SlotDots } from "./slot-dots";
import { primaryButton } from "./styles";

const EVERYONE = ["purple", "orange", "green", "red", "mint"];

// 실제 방과 같은 달력 한 주. 점이 모이는 때가 1위가 되는 모습을 그림으로 보여 준다.
const WEEK: { day: string; date: number; am: string[]; pm: string[] }[] = [
  { day: "월", date: 11, am: [], pm: ["orange"] },
  { day: "화", date: 12, am: ["purple"], pm: [] },
  { day: "수", date: 13, am: [], pm: ["green", "red"] },
  { day: "목", date: 14, am: ["mint"], pm: ["purple", "orange"] },
  { day: "금", date: 15, am: [], pm: ["red", "mint", "green"] },
  { day: "토", date: 16, am: ["orange", "green"], pm: EVERYONE },
  { day: "일", date: 17, am: ["red"], pm: ["purple"] },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:grid lg:max-w-5xl lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-20 lg:py-10">
      <div className="lg:row-start-2">
        <p className="text-title font-extrabold text-main">그때</p>
        <h1 className="mt-7 text-hero font-extrabold lg:mt-5 lg:text-[3.25rem]">
          모두 되는
          <br />
          그때를 찾아요
        </h1>
      </div>

      <div
        aria-hidden
        className="my-9 max-[359px]:my-7 lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:my-0 lg:self-center"
      >
        <div className="-mx-2 grid grid-cols-7 text-center">
          {WEEK.map(({ day, date, am, pm }) => (
            <div key={date} className="px-px">
              <span className="block pb-1.5 text-note text-ink-soft">{day}</span>
              <span className="block border-t border-line pt-1.5 pb-1 text-[1rem] tabular-nums">
                {date}
              </span>
              <span className="grid h-9 place-items-center border-b border-line">
                <SlotDots colors={am} />
              </span>
              <span
                className={`grid h-9 place-items-center rounded-b-[0.625rem] ${
                  pm === EVERYONE ? "bg-water text-on-water" : ""
                }`}
              >
                <SlotDots colors={pm} />
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3.5 rounded-[1.25rem] bg-water px-4 py-3 max-[359px]:gap-2.5 text-on-water">
          <AwardBadge
            rank={1}
            className="w-10 text-main"
            numberClass="fill-on-main"
          />
          <p className="flex-1 text-title font-extrabold whitespace-nowrap max-[359px]:text-body">
            1월 16일 오후
          </p>
          <span className="flex gap-1">
            {EVERYONE.map((color) => (
              <Dot key={color} color={color} size="size-3.5" />
            ))}
          </span>
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-7 lg:row-start-3 lg:mt-10 lg:max-w-sm">
        <Link href="/new" className={primaryButton}>
          방 만들기
        </Link>
        <EnterRoom />
      </div>
    </main>
  );
}
