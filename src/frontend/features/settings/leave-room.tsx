import { useState } from "react";
import { dangerButton, secondaryButton } from "@/frontend/styles/class-names";

export function LeaveRoom({ onLeave }: { onLeave: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <section>
      <button
        type="button"
        disabled={asking}
        onClick={() => setAsking(true)}
        className="press flex min-h-11 w-full items-center text-left text-danger"
      >
        이 방에서 나가기
      </button>
      <p className="text-sub text-ink-soft">
        이 기기에서만 지워지고 투표는 방에 남아요. 다시 들어오려면 내 수정
        링크가 필요해요.
      </p>
      {asking && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setAsking(false)}
            className={secondaryButton}
          >
            취소
          </button>
          <button type="button" onClick={onLeave} className={dangerButton}>
            나가기
          </button>
        </div>
      )}
    </section>
  );
}
