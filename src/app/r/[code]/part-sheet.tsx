import { useEffect, useEffectEvent, type RefObject } from "react";
import { formatDay } from "@/lib/dates";
import { toSlot, type Part, type Slot } from "@/lib/slots";
import { Check } from "../../icons";
import { SheetHeader } from "./sheet-header";
import { useSwipeDown } from "./use-swipe-down";

const OPTIONS: { label: string; targets: Part[] }[] = [
  { label: "오전", targets: ["am"] },
  { label: "오후", targets: ["pm"] },
  { label: "하루 종일", targets: ["am", "pm"] },
];

/**
 * 누른 날짜의 오전, 오후를 고르는 시트. 화면을 막지 않아서, 열어 둔 채로 다른 날짜를
 * 이어서 누를 수 있다. 적용하기 버튼 뒤에서 올라오므로 버튼은 늘 같은 자리에 있다.
 */
export function PartSheet({
  ref,
  date,
  open,
  mySlots,
  onToggle,
  onShowPeople,
  onClose,
}: {
  ref: RefObject<HTMLDivElement | null>;
  /** 닫힌 뒤에도 내려가는 동안 보여 줄 날짜가 남아 있다. */
  date: string | null;
  open: boolean;
  mySlots: ReadonlySet<Slot>;
  onToggle: (date: string, parts: Part[]) => void;
  onShowPeople: (date: string) => void;
  onClose: () => void;
}) {
  const swipe = useSwipeDown(onClose);
  const closeOnEscape = useEffectEvent((event: KeyboardEvent) => {
    // 다른 창이 위에 떠 있으면 Esc는 그 창을 닫는 데 쓰인다.
    if (event.key === "Escape" && !document.querySelector("dialog[open]"))
      onClose();
  });
  useEffect(() => {
    if (!open) return;
    const listener = (event: KeyboardEvent) => closeOnEscape(event);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [open]);

  return (
    // 시트가 버튼 아래로 삐져나오지 않게 자른다. 위쪽 여백은 그림자 자리다.
    <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-clip pt-8">
      <div
        ref={ref}
        role="group"
        aria-labelledby="picker-title"
        inert={!open}
        style={swipe.style}
        className={`rounded-t-[1.25rem] sheet-surface pb-2 shadow-[0_0_0_1px_var(--line),0_-8px_24px_rgb(0_0_0/0.10)] transition-[translate,visibility] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          open ? "pointer-events-auto" : "invisible translate-y-full"
        }`}
      >
        {date && (
          <>
            <SheetHeader
              titleId="picker-title"
              title={formatDay(date)}
              closeLabel="고르기 닫기"
              onClose={onClose}
              handle={swipe.handle}
            >
              <button
                type="button"
                onClick={() => onShowPeople(date)}
                className="press h-11 shrink-0 px-2 text-sub text-ink-soft underline decoration-line decoration-2 underline-offset-4"
              >
                누가 되나요?
              </button>
            </SheetHeader>
            <div className="mt-1.5 grid grid-cols-3 gap-2 px-5">
              {OPTIONS.map(({ label, targets }) => {
                const picked = targets.every((part) =>
                  mySlots.has(toSlot(date, part)),
                );
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={picked}
                    onClick={() => onToggle(date, targets)}
                    className={`press flex h-13 items-center justify-center gap-1 rounded-2xl font-semibold ${
                      picked ? "bg-pick" : "bg-fill"
                    }`}
                  >
                    {picked && <Check className="size-4" />}
                    {label}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
