import Link from "next/link";
import { EnterRoom } from "@/frontend/features/menu/enter-room";
import { TopBar } from "@/frontend/features/menu/top-bar";
import { primaryButton } from "@/frontend/styles/class-names";
import { DoorIcon, SendIcon, VoteIcon } from "@/frontend/ui/icons";
import { Logo } from "@/frontend/ui/logo";

const STEPS = [
  { Icon: DoorIcon, text: "방 만들기" },
  { Icon: SendIcon, text: "링크 보내기" },
  { Icon: VoteIcon, text: "되는 날 고르기" },
];

/** 첫 화면. 낮은 휴대폰(높이 640px 미만)에서도 방 코드 칸까지 보이게 간격을 줄인다. */
export function LandingPage() {
  return (
    <>
      <TopBar showLogo={false} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-8 [@media(height<40rem)]:pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div role="img" aria-label="그때">
          <Logo height={64} />
        </div>
        <h1 className="mt-5 text-display font-bold">친구들과 되는 날 찾기</h1>

        {/* 차례가 보이도록 그림 사이를 짧은 선으로 잇는다. */}
        <ol className="mt-8">
          {STEPS.map(({ Icon, text }) => (
            <li key={text} className="group flex gap-4">
              <span className="flex flex-col items-center text-main">
                <Icon className="size-7" />
                <span className="my-2 h-6 w-px bg-line group-last:hidden [@media(height<40rem)]:my-1 [@media(height<40rem)]:h-3" />
              </span>
              <span className="pt-0.5">{text}</span>
            </li>
          ))}
        </ol>

        <div className="mt-auto flex flex-col gap-8 pt-10 lg:mt-0">
          <Link href="/new" className={primaryButton}>
            방 만들기
          </Link>
          <EnterRoom />
        </div>
      </main>
    </>
  );
}
