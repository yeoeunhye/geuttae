"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState } from "react";
import {
  findRoomAction,
  type EnterRoomState,
} from "@/backend/api/room-actions";
import { confirmLeave } from "@/frontend/lib/leave-check";
import { fieldLabel, secondaryButton, textField } from "@/frontend/styles/class-names";
import { DownNotice } from "@/frontend/ui/down-notice";

export function EnterRoom({
  id = "room-code",
  autoFocus = false,
  onFound,
}: {
  /** 첫 화면과 메뉴에 함께 있을 수 있어서 서로 달라야 한다. */
  id?: string;
  autoFocus?: boolean;
  onFound?: () => void;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(
    async (_previous: EnterRoomState, code: string): Promise<EnterRoomState> => {
      try {
        const result = await findRoomAction(code);
        if (result.status === "found" && confirmLeave()) {
          router.push(`/r/${result.code}`);
          onFound?.();
        }
        return result;
      } catch {
        return {
          status: "error",
          message: "방을 찾지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.",
        };
      }
    },
    { status: "idle" },
  );
  const message = state.status === "error" ? state.message : null;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const code = String(new FormData(event.currentTarget).get("code"));
        startTransition(() => action(code));
      }}
    >
      <label htmlFor={id} className={fieldLabel}>
        받은 방 코드
      </label>
      <div className="flex items-end gap-4">
        <input
          id={id}
          autoFocus={autoFocus}
          name="code"
          type="text"
          placeholder="코드 6자리"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={message ? true : undefined}
          aria-describedby={`${id}-error`}
          className={`${textField} flex-1 uppercase placeholder:normal-case`}
        />
        <button
          type="submit"
          disabled={pending}
          className={`${secondaryButton} h-11! w-auto! shrink-0`}
        >
          입장
        </button>
      </div>
      <p
        id={`${id}-error`}
        role="alert"
        className="mt-2 text-sub text-danger empty:hidden"
      >
        {message}
      </p>
      {state.status === "down" && (
        <div className="mt-4">
          <DownNotice toastAbove="button" />
        </div>
      )}
    </form>
  );
}
