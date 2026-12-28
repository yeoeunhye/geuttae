"use client";

import { primaryButton } from "../../styles";

export default function RoomError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-10 pb-10">
      <h1 className="text-large font-extrabold">방을 열지 못했어요</h1>
      <p className="mt-2 text-ink-soft">인터넷을 확인하고 다시 눌러 주세요.</p>
      <button
        type="button"
        onClick={() => retry()}
        className={`${primaryButton} mt-8`}
      >
        다시 열기
      </button>
    </main>
  );
}
