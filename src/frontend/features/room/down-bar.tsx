import { useTransition } from "react";
import type { ToastAbove } from "@/frontend/ui/copy-list";
import { DownNotice } from "@/frontend/ui/down-notice";

/** 열어 둔 방에서 연결이 안 될 때 위쪽에 보이는 안내. 보던 화면과 고르던 투표는 그대로 둔다. */
export function DownBar({
  toastAbove,
  onRetry,
}: {
  toastAbove: ToastAbove;
  onRetry: () => Promise<void>;
}) {
  const [pending, startRetry] = useTransition();

  return (
    <aside aria-label="연결 안내" className="bg-fill">
      <div className="mx-auto max-w-md px-5 pt-3 text-sub">
        <DownNotice toastAbove={toastAbove} />
        <button
          type="button"
          disabled={pending}
          onClick={() => startRetry(onRetry)}
          className="press flex min-h-11 items-center font-bold text-main"
        >
          {pending ? "다시 확인하는 중" : "다시 시도"}
        </button>
      </div>
    </aside>
  );
}
