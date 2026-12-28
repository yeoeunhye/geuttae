"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  clearLinkToken,
  readLinkToken,
  readSavedToken,
  removeSavedToken,
  saveToken,
} from "@/lib/room-token";
import type { RoomView } from "@/lib/rooms";
import { Dot } from "../../dot";
import { primaryButton } from "../../styles";
import { findMeAction } from "./actions";
import { AdminMenu } from "./admin-menu";
import { JoinForm } from "./join-form";
import { Member, type Seat } from "./member";
import { Result } from "./result";
import { useLiveRoom } from "./use-live-room";

type Phase =
  | { name: "checking" }
  | { name: "failed" }
  | { name: "guest"; brokenLink: boolean }
  | { name: "member"; seat: Seat }
  // 이미 자리가 있는 기기에서 다른 사람의 수정 링크를 연 경우
  | { name: "choose"; saved: Seat; linked: Seat };

// 컴퓨터에서는 달력이 있는 화면만 넓게 쓴다.
const narrow = "mx-auto flex w-full max-w-md flex-1 flex-col";
const wide = `${narrow} lg:max-w-5xl`;

async function findSeat(code: string, token: string | null) {
  const me = token ? await findMeAction(code, token) : null;
  return me && token ? { me, token } : null;
}

/** 링크의 토큰과 이 기기에 저장된 토큰으로 내 자리를 찾는다. */
async function resolvePhase(code: string): Promise<Phase> {
  const linkToken = readLinkToken();
  const savedToken = readSavedToken(code);

  const linked = await findSeat(code, linkToken);
  const saved =
    savedToken === linkToken ? linked : await findSeat(code, savedToken);

  if (linked && saved && linked.token !== saved.token)
    return { name: "choose", saved, linked };

  const seat = linked ?? saved;
  if (seat) return { name: "member", seat };
  return { name: "guest", brokenLink: linkToken !== null };
}

export function RoomClient({ initialRoom }: { initialRoom: RoomView }) {
  const { room, gone, reload, apply, leave } = useLiveRoom(initialRoom);
  const [phase, setPhase] = useState<Phase>({ name: "checking" });
  const [attempt, setAttempt] = useState(0);
  const { code } = room;

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const next = await resolvePhase(code);
        if (cancelled) return;
        if (next.name === "member") saveToken(code, next.seat.token);
        if (next.name === "guest") removeSavedToken(code);
        if (readLinkToken() !== null) clearLinkToken();
        setPhase(next);
      } catch {
        // 연결 문제일 뿐이니 저장된 토큰은 지우지 않는다.
        if (!cancelled) setPhase({ name: "failed" });
      }
    }

    // 방이 이미 열린 탭에 수정 링크를 붙여 넣으면 새로고침 없이 # 뒤만 바뀐다.
    function onHashChange() {
      if (readLinkToken() !== null) check();
    }

    check();
    window.addEventListener("hashchange", onHashChange);
    return () => {
      cancelled = true;
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [code, attempt]);

  // 보고 있던 방이 끝나면 결과를 맨 위부터 보여 준다.
  const endedWhileOpen =
    initialRoom.endedText === null && room.endedText !== null;
  useEffect(() => {
    if (endedWhileOpen) window.scrollTo(0, 0);
  }, [endedWhileOpen]);

  function sitDown(seat: Seat) {
    saveToken(code, seat.token);
    setPhase({ name: "member", seat });
  }

  if (gone)
    return (
      <div className={narrow}>
        <h1 className="text-large font-extrabold">방을 삭제했어요</h1>
        <Link href="/" className={`${primaryButton} mt-8`}>
          처음으로
        </Link>
      </div>
    );

  const ended = room.endedText !== null;
  const shortText = (room.endedText ?? room.deadlineText).replace(/^\d+년 /, "");
  const header = (
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-title font-bold wrap-anywhere">{room.name}</h1>
        <p className="text-sub text-ink-soft">
          {ended ? `${shortText}에` : shortText}{" "}
          <span className="whitespace-nowrap">
            {ended ? "투표 종료" : "투표 마감"}
          </span>
        </p>
      </div>
      <AdminMenu
        code={code}
        ended={ended}
        onClosed={apply}
        onDeleted={() => {
          removeSavedToken(code);
          leave();
        }}
      />
    </header>
  );

  if (ended)
    return (
      <div className={`${wide} pb-12`}>
        {header}
        <Result
          room={room}
          myColor={phase.name === "member" ? phase.seat.me.color : null}
        />
      </div>
    );

  return (
    <div className={phase.name === "member" ? wide : narrow}>
      {header}

      {phase.name === "checking" && (
        <p className="mt-10 text-ink-soft">내 자리를 찾는 중</p>
      )}

      {phase.name === "failed" && (
        <div className="mt-10">
          <h2 className="text-title font-bold">내 자리를 확인하지 못했어요</h2>
          <p className="mt-1.5 text-ink-soft">
            인터넷을 확인하고 다시 눌러 주세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setPhase({ name: "checking" });
              setAttempt(attempt + 1);
            }}
            className={`${primaryButton} mt-6`}
          >
            다시 확인하기
          </button>
        </div>
      )}

      {phase.name === "choose" && (
        <ChooseSeat
          saved={phase.saved}
          linked={phase.linked}
          onChoose={sitDown}
        />
      )}

      {phase.name === "guest" && (
        <>
          {phase.brokenLink && (
            <p role="alert" className="mt-8 text-sub text-danger">
              이 수정 링크로는 자리를 찾지 못했어요. 링크를 끝까지 복사했는지
              확인해 주세요.
            </p>
          )}
          {room.participants.length >= room.maxPeople ? (
            <section className="mt-10">
              <h2 className="text-title font-bold">인원이 다 찼어요</h2>
              <p className="mt-1.5 text-ink-soft">
                이미 들어온 적이 있다면 전에 쓴 기기나 내 수정 링크로 열어
                주세요.
              </p>
            </section>
          ) : (
            <JoinForm room={room} onReload={reload} onJoined={sitDown} />
          )}
        </>
      )}

      {phase.name === "member" && (
        <Member
          key={phase.seat.token}
          room={room}
          seat={phase.seat}
          onReload={reload}
          onSaved={apply}
        />
      )}
    </div>
  );
}

function ChooseSeat({
  saved,
  linked,
  onChoose,
}: {
  saved: Seat;
  linked: Seat;
  onChoose: (seat: Seat) => void;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-title font-bold">어느 자리로 들어갈까요?</h2>
      <p className="mt-1.5 text-ink-soft">
        링크의 자리로 바꾸면 지금 자리로 돌아오기 어려워요.
      </p>
      <div className="mt-5 flex flex-col gap-2.5">
        {[
          { seat: saved, label: "지금 자리 그대로" },
          { seat: linked, label: "링크의 자리로 바꾸기" },
        ].map(({ seat, label }) => (
          <button
            key={seat.token}
            type="button"
            onClick={() => onChoose(seat)}
            className="press flex min-h-18 items-center gap-3 rounded-[0.875rem] bg-fill px-4 py-3 text-left"
          >
            <Dot color={seat.me.color} />
            <span className="min-w-0">
              <span className="block font-semibold wrap-anywhere">
                {seat.me.nickname}
              </span>
              <span className="block text-sub text-ink-soft">{label}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
