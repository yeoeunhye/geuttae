import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

const DISMISS_PX = 56;

/** 시트의 위쪽을 잡고 아래로 밀어서 닫는다. handle은 잡는 곳에, style은 움직일 시트에 붙인다. */
export function useSwipeDown(onDismiss: () => void) {
  const [offset, setOffset] = useState(0);
  const startY = useRef<number | null>(null);

  function finish(dismiss: boolean) {
    if (startY.current === null) return;
    startY.current = null;
    setOffset(0);
    if (dismiss) onDismiss();
  }

  const style: CSSProperties | undefined =
    offset > 0 ? { translate: `0 ${offset}px`, transition: "none" } : undefined;

  return {
    style,
    handle: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (!event.isPrimary || event.button !== 0) return;
        if ((event.target as Element).closest("button")) return;
        startY.current = event.clientY;
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        if (startY.current !== null)
          setOffset(Math.max(0, event.clientY - startY.current));
      },
      onPointerUp: () => finish(offset > DISMISS_PX),
      onPointerCancel: () => finish(false),
    },
  };
}
