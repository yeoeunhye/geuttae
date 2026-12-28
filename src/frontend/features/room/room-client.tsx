"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { RoomView } from "@/backend/api/types";
import { AdminPanel } from "@/frontend/features/admin/admin-panel";
import type { MenuView } from "@/frontend/features/menu/menu-panel";
import { TopBar } from "@/frontend/features/menu/top-bar";
import { Ranking } from "@/frontend/features/ranking/ranking";
import { SettingsPanel } from "@/frontend/features/settings/settings-panel";
import { EndedVoteTab } from "@/frontend/features/vote/ended-vote-tab";
import { VoteTab } from "@/frontend/features/vote/vote-tab";
import { clearLinkToken, readLinkToken } from "@/frontend/lib/room-links";
import type { Seat } from "@/frontend/lib/seat";
import { forgetRoom, saveSeat } from "@/frontend/lib/seat-storage";
import { primaryButton } from "@/frontend/styles/class-names";
import { resolvePhase, type Phase } from "./find-seat";
import { DownBar } from "./down-bar";
import { HomeTab } from "./home-tab";
import { KakaoNotice } from "./kakao-notice";
import { RoomEntrance } from "./room-entrance";
import { TabBar, type Tab } from "./tab-bar";
import { useLiveRoom } from "./use-live-room";
import { useTabScroll } from "./use-tab-scroll";

const page = "mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-6";

export function RoomClient({ initialRoom }: { initialRoom: RoomView }) {
  const router = useRouter();
  const { room, gone, down, reload, apply, leave } = useLiveRoom(initialRoom);
  const [phase, setPhase] = useState<Phase>({ name: "checking" });
  const [attempt, setAttempt] = useState(0);
  const { code, name } = room;
  const ended = room.endedText !== null;

  // 열려 있는 방은 홈부터, 끝난 방은 순위부터 보여 준다. 보고 있던 방이 끝나도 순위로 옮긴다.
  const [pickedTab, setPickedTab] = useState<Tab | null>(null);
  const [wasEnded, setWasEnded] = useState(ended);
  if (wasEnded !== ended) {
    setWasEnded(ended);
    setPickedTab(null);
  }
  const tab = pickedTab ?? (ended ? "rank" : "home");
  const [unsaved, setUnsaved] = useState(false);
  useTabScroll(tab);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      const next = await resolvePhase(code);
      if (cancelled) return;
      // 연결 문제면 저장된 토큰도 링크의 토큰도 지우지 않는다.
      if (next.name !== "failed") {
        if (next.name === "member") saveSeat(code, next.seat.token, name);
        if (next.name === "guest") forgetRoom(code);
        if (readLinkToken() !== null) clearLinkToken();
      }
      setPhase(next);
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
  }, [code, name, attempt]);

  function sitDown(seat: Seat) {
    saveSeat(code, seat.token, name);
    setPhase({ name: "member", seat });
  }

  if (gone)
    return (
      <>
        <TopBar />
        <main className={page}>
          <h1 className="text-title font-bold">방을 삭제했어요</h1>
          <Link href="/" className={`${primaryButton} mt-8`}>
            처음으로
          </Link>
        </main>
      </>
    );

  const seat = phase.name === "member" ? phase.seat : null;
  const views: MenuView[] = [
    {
      title: "관리자",
      render: (close) => (
        <AdminPanel
          room={room}
          onClosed={(next) => {
            apply(next);
            close();
          }}
          onChanged={(next) => {
            apply(next);
            setPickedTab("home");
            close();
          }}
          onDeleted={() => {
            forgetRoom(code);
            leave();
            close();
          }}
        />
      ),
    },
  ];
  if (seat)
    views.unshift({
      title: "설정",
      render: () => (
        <SettingsPanel
          room={room}
          seat={seat}
          onRenamed={(me) => {
            setPhase({ name: "member", seat: { ...seat, me } });
            reload();
          }}
          onLeave={() => {
            forgetRoom(code);
            // 돌아왔을 때 떠난 자리가 남아 있지 않게 처음 상태로 되돌린다.
            setPhase({ name: "checking" });
            setPickedTab(null);
            router.push("/");
          }}
        />
      ),
    });
  const topBar = (
    <>
      <TopBar roomCode={code} views={views} />
      {down && (
        <DownBar
          toastAbove={
            !seat && !ended
              ? "button"
              : tab === "vote" && !ended
                ? "tabsAndButton"
                : "tabs"
          }
          onRetry={reload}
        />
      )}
      {!down && !ended && (
        <KakaoNotice code={code} token={seat?.token ?? null} />
      )}
    </>
  );

  // 끝난 방의 결과는 들어온 적 없는 사람도 본다.
  if (!seat && !ended)
    return (
      <>
        {topBar}
        <main className={page}>
          <RoomEntrance
            room={room}
            phase={phase}
            onReload={reload}
            onRetry={() => {
              setPhase({ name: "checking" });
              setAttempt(attempt + 1);
            }}
            onChoose={sitDown}
            onJoined={(joined) => {
              // 방 소개는 방금 봤으므로 바로 날짜를 고르게 한다.
              setPickedTab("vote");
              sitDown(joined);
            }}
          />
        </main>
      </>
    );

  const myColor = seat?.me.color ?? null;
  // 탭을 옮겨도 지우지 않고 숨기기만 한다. 고르던 투표와 보던 달이 그대로 남는다.
  return (
    <>
      {topBar}
      <main className={`${page} pb-(--bar-tabs)`}>
        <div hidden={tab !== "home"} className="pb-8">
          <HomeTab room={room} myColor={myColor} />
        </div>
        <div
          hidden={tab !== "vote"}
          className={tab === "vote" ? "flex flex-1 flex-col" : undefined}
        >
          <h1 className="sr-only">투표</h1>
          {ended ? (
            <div className="pb-8">
              <EndedVoteTab room={room} myColor={myColor} />
            </div>
          ) : (
            seat && (
              <VoteTab
                key={seat.token}
                room={room}
                seat={seat}
                onReload={reload}
                onSaved={apply}
                onUnsavedChange={setUnsaved}
              />
            )
          )}
        </div>
        <div hidden={tab !== "rank"} className="pb-8">
          <Ranking room={room} final={ended} />
        </div>
      </main>
      <TabBar current={tab} unsaved={unsaved} onChange={setPickedTab} />
    </>
  );
}
