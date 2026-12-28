"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCopy } from "@/lib/use-copy";
import { bottomBar, primaryButton } from "../styles";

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

  // 긴 입력 화면 아래쪽에서 넘어오므로 맨 위부터 보여 준다.
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  // 방을 만든 뒤 브라우저에서만 그려지는 화면이라 window를 바로 써도 된다.
  const link = `${window.location.origin}/r/${code}`;

  return (
    <>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-8 text-large font-extrabold outline-none"
      >
        방을 만들었어요
      </h1>
      <p className="mt-1 text-ink-soft wrap-anywhere">{name}</p>

      <section className="mt-9">
        <h2 className="text-title font-bold">친구에게 보내기</h2>
        <CopyRow label="링크" value={link} />
        <CopyRow label="방 코드" value={code} large />
      </section>

      <section className="mt-8 mb-10 rounded-[1.25rem] bg-water px-5 pt-5 pb-3 text-on-water">
        <h2 className="text-title font-bold">나만 알고 있기</h2>
        <p className="mt-1 text-sub">
          투표를 종료하거나 방을 삭제할 때 필요해요. 다시 볼 수 없으니 지금
          복사해 두세요.
        </p>
        <CopyRow label="관리자 비밀번호" value={adminPassword} large onWater />
      </section>

      <div className={`${bottomBar} mt-auto`}>
        <Link href={`/r/${code}`} className={primaryButton}>
          방으로 들어가기
        </Link>
      </div>
    </>
  );
}

function CopyRow({
  label,
  value,
  large = false,
  onWater = false,
}: {
  label: string;
  value: string;
  large?: boolean;
  /** 물빛 바탕 위에 놓인 줄. 버튼이 묻히지 않게 흰 바탕을 쓴다. */
  onWater?: boolean;
}) {
  const [result, copy] = useCopy();

  return (
    <div className="py-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-note opacity-80">{label}</p>
          <p
            className={`wrap-anywhere select-all ${
              large ? "text-large leading-tight font-bold tracking-wide" : ""
            }`}
          >
            {value}
          </p>
        </div>
        <button
          type="button"
          aria-label={`${label} 복사`}
          onClick={() => copy(value)}
          className={`press flex h-11 min-w-18 shrink-0 items-center justify-center rounded-xl px-4 text-sub font-bold text-deep ${
            onWater ? "bg-paper" : "bg-tint"
          }`}
        >
          {result === "copied" ? "복사됨" : "복사"}
        </button>
      </div>
      <p role="status" className="mt-1 text-sub empty:hidden">
        {result === "failed" &&
          "복사하지 못했어요. 글자를 길게 눌러 복사해 주세요."}
        {result === "copied" && <span className="sr-only">{label} 복사됨</span>}
      </p>
    </div>
  );
}
