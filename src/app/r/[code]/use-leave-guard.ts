import { useEffect, useEffectEvent, useRef } from "react";

const GUARD = "geuttaeLeaveGuard";
const MESSAGE = "아직 적용 안 한 날짜가 있어요. 적용하지 않고 나갈까요?";

/**
 * 저장 안 한 변경이 있을 때 나가려고 하면 물어본다.
 * - 새로고침, 탭 닫기, 다른 사이트로 가기: 브라우저의 기본 경고(beforeunload)
 * - 뒤로 가기: Next.js 안에서의 이동이라 기본 경고가 뜨지 않는다. 그래서 같은 주소의
 *   기록을 하나 더 쌓아 두고, 뒤로 가기로 그 기록이 빠질 때 직접 물어본다.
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

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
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
