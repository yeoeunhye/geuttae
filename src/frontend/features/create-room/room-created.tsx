"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRoomLink } from "@/frontend/hooks/use-room-link";
import { bottomBar, primaryButton } from "@/frontend/styles/class-names";
import { CopyList } from "@/frontend/ui/copy-list";

export function RoomCreated({
  name,
  code,
  adminPassword,
}: {
  name: string;
  code: string;
  adminPassword: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const link = useRoomLink(code);

  // 긴 입력 화면 아래쪽에서 넘어오므로 맨 위부터 보여 준다.
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-title font-bold outline-none"
      >
        방을 만들었어요
      </h1>
      <p className="mt-1 text-ink-soft wrap-anywhere">{name}</p>

      <div className="mt-6 mb-8 border-y border-line pt-3 pb-4">
        <CopyList
          items={[
            { label: "방 코드", value: code },
            { label: "링크", value: link },
            { label: "관리자 비밀번호", value: adminPassword },
          ]}
          toastAbove="button"
        />
        <p className="mt-2 text-sub">
          비밀번호는 투표를 종료하거나 날짜를 확정할 때 필요해요. 지금만 볼 수
          있으니 복사해 두세요.
        </p>
      </div>

      <div className={`${bottomBar} mt-auto`}>
        <Link href={`/r/${code}`} className={primaryButton}>
          방 들어가기
        </Link>
      </div>
    </>
  );
}
