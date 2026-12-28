"use client";

import { TopBar } from "@/frontend/features/menu/top-bar";
import { primaryButton } from "@/frontend/styles/class-names";

/** 서버에 닿지 못했을 때 */
export function RoomError({ retry }: { retry: () => void }) {
  return (
    <>
      <TopBar />
      <main className="mx-auto w-full max-w-md px-5 pt-6 pb-10">
        <h1 className="text-title font-bold">방을 열지 못했어요</h1>
        <p className="mt-2 text-ink-soft">인터넷을 확인하고 다시 눌러 주세요.</p>
        <button
          type="button"
          onClick={() => retry()}
          className={`${primaryButton} mt-8`}
        >
          다시 열기
        </button>
      </main>
    </>
  );
}
