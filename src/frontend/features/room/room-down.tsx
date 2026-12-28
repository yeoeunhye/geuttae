"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { TopBar } from "@/frontend/features/menu/top-bar";
import { primaryButton } from "@/frontend/styles/class-names";
import { DownNotice } from "@/frontend/ui/down-notice";

/** 방을 열 때 서버가 DB에 연결하지 못한 경우. 방이 있는지 모르므로 이 기기의 자리는 지우지 않는다. */
export function RoomDown() {
  const router = useRouter();
  const [pending, startRetry] = useTransition();

  return (
    <>
      <TopBar />
      <main className="mx-auto w-full max-w-md px-5 pt-6 pb-10">
        <h1 className="text-title font-bold">지금 잠깐 쓸 수 없어요</h1>
        <div className="mt-2">
          <DownNotice
            title="방을 아직 불러오지 못했어요."
            toastAbove="button"
          />
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={() => startRetry(() => router.refresh())}
          className={`${primaryButton} mt-6`}
        >
          {pending ? "다시 여는 중" : "다시 시도"}
        </button>
      </main>
    </>
  );
}
