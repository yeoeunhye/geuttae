import { useState } from "react";
import { useToast } from "@/frontend/hooks/use-toast";
import { copyText } from "@/frontend/lib/copy-text";
import { CopyIcon } from "./icons";

/** 실패 안내는 글자를 길게 누를 때까지 읽을 수 있게 더 오래 둔다. */
const FAILED_MS = 5000;

/** 안내가 가리면 안 되는 아래쪽 막대 */
const TOAST_PLACE = {
  tabs: "bottom-[calc(var(--bar-tabs)+1rem)]",
  /** 투표 탭처럼 탭 위에 버튼이 하나 더 있을 때 */
  tabsAndButton: "bottom-[calc(var(--bar-tabs)+5.75rem)]",
  button: "bottom-[calc(5.5rem+max(1rem,env(safe-area-inset-bottom)))]",
};

export type ToastAbove = keyof typeof TOAST_PLACE;

/** 이름, 값, 복사 아이콘이 한 줄인 목록. 긴 값은 …로 줄여 보여 주고 복사는 전체를 한다. */
export function CopyList({
  items,
  toastAbove,
}: {
  items: { label: string; value: string }[];
  toastAbove: ToastAbove;
}) {
  const [toast, showToast] = useToast();
  const [copyBlocked, setCopyBlocked] = useState(false);

  async function copy(label: string, value: string) {
    if (await copyText(value)) {
      showToast(`${label}${subjectParticle(label)} 복사되었어요!`);
      return;
    }
    setCopyBlocked(true);
    showToast("복사하지 못했어요. 길게 눌러 복사해 주세요", FAILED_MS);
  }

  return (
    <>
      <ul className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4">
        {items.map(({ label, value }) => (
          <li
            key={label}
            className="col-span-3 grid min-h-12 grid-cols-subgrid items-center"
          >
            <span className="text-sub text-ink-soft">{label}</span>
            {/* 직접 골라야 하는 브라우저에서는 줄이지 않고 다 보여 준다. */}
            <span
              className={`select-all ${copyBlocked ? "py-3 break-all" : "truncate"}`}
            >
              {value}
            </span>
            <button
              type="button"
              aria-label={`${label} 복사`}
              onClick={() => copy(label, value)}
              className="press -mr-3 grid size-11 place-items-center text-ink-soft"
            >
              <CopyIcon />
            </button>
          </li>
        ))}
      </ul>
      <div
        role="status"
        className={`pointer-events-none fixed inset-x-5 z-30 flex justify-center ${TOAST_PLACE[toastAbove]}`}
      >
        {toast && (
          <p
            key={toast.id}
            className="rounded-xl bg-ink px-4 py-3 text-center text-sub text-paper transition-opacity starting:opacity-0"
          >
            {toast.text}
          </p>
        )}
      </div>
    </>
  );
}

/** "링크가", "이메일이"처럼 마지막 글자에 받침이 있는지에 맞춘다. */
function subjectParticle(label: string) {
  const last = label.charCodeAt(label.length - 1) - "가".charCodeAt(0);
  return last % 28 === 0 ? "가" : "이";
}
