import { useRef, type MouseEvent, type PointerEvent } from "react";

const LONG_PRESS_MS = 500;
const MOVE_LIMIT_PX = 10;

/** 0.5초 꾹 누르기와 오른쪽 클릭을 알아챈다. 꾹 누른 뒤 손을 뗄 때 생기는 클릭은 무시하게 한다. */
export function useLongPress(onLongPress: (date: string) => void) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const handled = useRef(false);

  function cancel() {
    clearTimeout(timer.current);
  }

  function fire(date: string) {
    cancel();
    handled.current = true;
    onLongPress(date);
  }

  return {
    shouldIgnoreClick(event: MouseEvent) {
      // detail이 0이면 키보드로 누른 것이다.
      return handled.current && event.detail !== 0;
    },
    handlers: (date: string) => ({
      onPointerDown(event: PointerEvent) {
        cancel();
        handled.current = false;
        if (event.button !== 0 || !event.isPrimary) return;
        start.current = { x: event.clientX, y: event.clientY };
        timer.current = setTimeout(() => fire(date), LONG_PRESS_MS);
      },
      onPointerMove(event: PointerEvent) {
        const { x, y } = start.current;
        if (Math.hypot(event.clientX - x, event.clientY - y) > MOVE_LIMIT_PX)
          cancel();
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
      onContextMenu(event: MouseEvent) {
        event.preventDefault();
        // 안드로이드는 꾹 누를 때도 이 이벤트가 온다. 이미 처리했으면 넘어간다.
        if (!handled.current) fire(date);
      },
    }),
  };
}
