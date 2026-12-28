import { useEffect, useEffectEvent, useRef } from "react";
import { confirmLeave, setLeaveCheck } from "@/frontend/lib/leave-check";

const GUARD = "geuttaeLeaveGuard";
const MESSAGE = "적용하지 않은 투표가 있어요. 그냥 나갈까요?";

/**
 * 저장 안 한 변경이 있을 때 나가려고 하면 물어본다.
 * - 새로고침, 탭 닫기, 다른 사이트로 가기: 브라우저의 기본 경고(beforeunload)
 * - 뒤로 가기: Next.js 안에서의 이동이라 기본 경고가 뜨지 않는다. 그래서 같은 주소의
 *   기록을 하나 더 쌓아 두고, 뒤로 가기로 그 기록이 빠질 때 직접 물어본다.
 * - 메뉴에서 다른 방이나 첫 화면으로 가기: 링크를 누르는 순간 직접 물어본다.
 * 같은 방 안에서 탭을 옮기는 것은 나가는 것이 아니라서 묻지 않는다.
 */
export function useLeaveGuard(dirty: boolean, onDiscard: () => void) {
  const dirtyRef = useRef(false);
  const guarded = useRef(false);
  const discard = useEffectEvent(onDiscard);

  useEffect(() => {
    // 새로고침하면 쌓아 둔 기록이 남아 있을 수 있다.
    guarded.current = Boolean(window.history.state?.[GUARD]);

    function onPopState(event: PopStateEvent) {
      if (!guarded.current || !event.state || event.state[GUARD]) return;

      if (dirtyRef.current && !window.confirm(MESSAGE)) {
        // 여기서 기록을 새로 쌓으면, 화면을 누르기 전까지 크롬이 그 기록을 건너뛰어
        // 다음 뒤로 가기 때 묻지 못한다. 이미 쌓아 둔 기록으로 되돌아간다.
        window.history.forward();
        return;
      }
      guarded.current = false;
      if (dirtyRef.current) {
        dirtyRef.current = false;
        discard();
      }
      window.history.back();
    }

    // 링크의 클릭 처리보다 먼저 받아서, 취소하면 이동하지 않게 한다.
    function onClick(event: MouseEvent) {
      const link = (event.target as Element).closest?.("a");
      if (!link || link.pathname === window.location.pathname) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (confirmLeave()) return;
      event.preventDefault();
      event.stopPropagation();
    }

    setLeaveCheck(() => {
      if (!dirtyRef.current) return true;
      if (!window.confirm(MESSAGE)) return false;
      dirtyRef.current = false;
      discard();
      return true;
    });
    window.addEventListener("popstate", onPopState);
    window.addEventListener("click", onClick, true);
    return () => {
      setLeaveCheck(null);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    dirtyRef.current = dirty;
    if (!dirty) return;

    if (!guarded.current) {
      guarded.current = true;
      window.history.pushState({ [GUARD]: true }, "");
    }

    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (dirtyRef.current) event.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);
}
