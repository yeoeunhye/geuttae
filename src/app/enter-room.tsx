"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState } from "react";
import { findRoomAction, type EnterRoomState } from "./actions";
import { secondaryButton, textField } from "./styles";

export function EnterRoom() {
  const router = useRouter();
  const [state, action, pending] = useActionState(
    async (_previous: EnterRoomState, code: string): Promise<EnterRoomState> => {
      try {
        const result = await findRoomAction(code);
        if (result.status === "found") router.push(`/r/${result.code}`);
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
      <label htmlFor="room-code" className="text-sub font-bold">
        받은 방 코드로 들어가기
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="room-code"
          name="code"
          type="text"
          placeholder="코드 6자리"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={message ? true : undefined}
          aria-describedby="room-code-error"
          className={`${textField} flex-1 uppercase placeholder:normal-case`}
        />
        <button
          type="submit"
          disabled={pending}
          className={`${secondaryButton} w-auto! shrink-0`}
        >
          입장
        </button>
      </div>
      <p
        id="room-code-error"
        role="alert"
        className="mt-2 text-sub text-danger empty:hidden"
      >
        {message}
      </p>
    </form>
  );
}
