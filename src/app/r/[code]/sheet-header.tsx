import type { ReactNode } from "react";
import { Close } from "../../icons";

/** 시트 맨 위의 손잡이, 제목, 닫기 버튼. handle을 붙인 이 부분을 잡고 아래로 밀 수 있다. */
export function SheetHeader({
  titleId,
  title,
  closeLabel,
  onClose,
  handle,
  children,
}: {
  titleId: string;
  title: string;
  closeLabel: string;
  onClose: () => void;
  handle: React.HTMLAttributes<HTMLElement>;
  children?: ReactNode;
}) {
  return (
    <div className="touch-none px-5 select-none" {...handle}>
      <div aria-hidden className="mx-auto h-1 w-9 translate-y-2 rounded-full bg-line" />
      <div className="flex items-center gap-1 pt-3.5">
        <h2 id={titleId} className="min-w-0 flex-1 text-title font-bold">
          {title}
        </h2>
        {children}
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="press -mr-2 grid size-11 shrink-0 place-items-center"
        >
          <span className="grid size-8 place-items-center rounded-full bg-fill text-ink-soft">
            <Close className="size-4.5" />
          </span>
        </button>
      </div>
    </div>
  );
}
