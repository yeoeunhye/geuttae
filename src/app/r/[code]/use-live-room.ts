import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { RoomView } from "@/lib/rooms";

// 서버 응답 시간을 더해도 5초 안에 반영되게 한다.
const POLL_MS = 4000;
const TIMEOUT_MS = 10000;

/**
 * 방 정보를 몇 초마다 새로 가져온다. 화면이 안 보일 때는 쉬고, 다시 보이면 바로 가져온다.
 * 끝난 방은 더 바뀌지 않으므로 그만 가져온다.
 * reload는 지금 바로 다시 가져오고, apply는 서버가 이미 돌려준 최신 정보를 넣는다.
 * leave는 이 기기에서 방을 삭제했을 때 부른다. gone이 켜지고 더 가져오지 않는다.
 */
export function useLiveRoom(initialRoom: RoomView) {
  const [room, setRoom] = useState(initialRoom);
  const [gone, setGone] = useState(false);
  const router = useRouter();
  const inFlight = useRef<AbortController | null>(null);
  const { code } = initialRoom;

  const reload = useCallback(async () => {
    inFlight.current?.abort();
    const controller = new AbortController();
    inFlight.current = controller;
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(`/api/rooms/${code}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (response.status === 404) {
        // 없어진 방. 서버가 안내 화면을 다시 그린다.
        router.refresh();
      } else if (response.ok) {
        const next: RoomView = await response.json();
        if (!controller.signal.aborted) setRoom(next);
      }
    } catch {
      // 잠깐 끊긴 것이면 다음 차례에 다시 가져온다.
    } finally {
      clearTimeout(timeout);
    }
  }, [code, router]);

  const apply = useCallback((next: RoomView) => {
    // 저장하기 전에 출발한 요청이 늦게 도착해 옛날 정보로 덮어쓰지 않게 한다.
    inFlight.current?.abort();
    setRoom(next);
  }, []);

  const leave = useCallback(() => {
    inFlight.current?.abort();
    setGone(true);
  }, []);

  const finished = gone || room.endedText !== null;
  useEffect(() => {
    if (finished) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;

    async function tick() {
      clearTimeout(timer);
      if (document.visibilityState === "visible") await reload();
      clearTimeout(timer);
      if (!stopped) timer = setTimeout(tick, POLL_MS);
    }

    function onVisible() {
      if (document.visibilityState === "visible") tick();
    }

    tick();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      inFlight.current?.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [reload, finished]);

  return { room, gone, reload, apply, leave };
}
