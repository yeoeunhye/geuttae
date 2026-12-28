"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCopy } from "@/lib/use-copy";
import { primaryButton } from "../styles";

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
    <div className="pt-9">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-large font-bold outline-none"
      >
        방을 만들었어요
      </h1>
      <p className="mt-1.5 text-ink-soft wrap-anywhere">{name}</p>

      <section className="mt-9">
        <h2 className="text-title font-bold">친구에게 보내 주세요</h2>
        <p className="mt-1 text-sub text-ink-soft">
          링크와 코드 중 하나만 보내도 들어올 수 있어요.
        </p>
        <div className="mt-3 divide-y divide-line border-y border-line">
          <CopyRow label="링크" value={link} />
          <CopyRow label="방 코드" value={code} large />
        </div>
      </section>

      <section className="mt-9 rounded-2xl bg-pick px-4 pt-4 pb-1">
        <h2 className="font-semibold">이건 나만 알고 있어요</h2>
        <p className="mt-1 text-sub">
          방을 일찍 끝낼 때 필요해요. 이 화면을 나가면 다시 볼 수 없으니 지금
          복사해 두세요.
        </p>
        <CopyRow label="관리자 비밀번호" value={adminPassword} large />
      </section>

      <Link href={`/r/${code}`} className={`${primaryButton} mt-9`}>
        방으로 들어가기
      </Link>
    </div>
  );
}

function CopyRow({
  label,
  value,
  large = false,
}: {
  label: string;
  value: string;
  large?: boolean;
}) {
  const [result, copy] = useCopy();

  return (
    <div className="py-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-note opacity-70">{label}</p>
          <p
            className={`wrap-anywhere select-all ${
              large ? "text-title font-semibold tracking-wider" : ""
            }`}
          >
            {value}
          </p>
        </div>
        <button
          type="button"
          aria-label={`${label} 복사`}
          onClick={() => copy(value)}
          className="press flex h-11 min-w-20 shrink-0 items-center justify-center rounded-full bg-ink px-4 text-sub font-semibold text-on-ink"
        >
          {result === "copied" ? "복사됨" : "복사"}
        </button>
      </div>
      <p role="status" className="mt-1.5 text-sub empty:hidden">
        {result === "failed" &&
          "복사하지 못했어요. 글자를 길게 눌러 복사해 주세요."}
        {result === "copied" && <span className="sr-only">{label} 복사됨</span>}
      </p>
    </div>
  );
}
