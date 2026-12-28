"use client";

import { startTransition, useActionState, useState } from "react";
import { joinRoomAction } from "@/backend/api/participant-actions";
import type { JoinErrors, RoomView } from "@/backend/api/types";
import {
  MAX_NICKNAME_LENGTH,
  PARTICIPANT_COLORS,
} from "@/backend/domain/participant";
import type { Seat } from "@/frontend/lib/seat";
import { bottomBar, fieldLabel, primaryButton, textField } from "@/frontend/styles/class-names";
import { DOWN_RETRY } from "@/frontend/ui/down-notice";
import { Dot } from "@/frontend/ui/dot";

type JoinState = {
  errors: JoinErrors;
  /** 안내가 가리키는 닉네임. 고쳐 쓰기 시작하면 안내를 지우는 데 쓴다. */
  sentNickname: string;
  failed: "none" | "offline" | "down";
};

export function JoinForm({
  room,
  onReload,
  onJoined,
}: {
  room: RoomView;
  onReload: () => Promise<void>;
  onJoined: (seat: Seat) => void;
}) {
  const [nickname, setNickname] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const taken = new Set(room.participants.map((person) => person.color));
  // 고르는 사이에 다른 사람이 가져간 색은 선택이 풀린다.
  const color = picked && !taken.has(picked) ? picked : null;

  const [state, submit, pending] = useActionState(
    async (): Promise<JoinState> => {
      try {
        const result = await joinRoomAction(room.code, nickname, color ?? "");
        // 성공하든 실패하든 참여자 목록과 막힌 색을 바로 최신으로 맞춘다.
        // unavailable이면 새로 받은 방 정보로 결과 화면이나 인원 초과 안내가 뜬다.
        await onReload();
        if (result.status === "joined") onJoined(result);
        return {
          errors: result.status === "invalid" ? result.errors : {},
          sentNickname: nickname,
          failed: result.status === "down" ? "down" : "none",
        };
      } catch {
        return { errors: {}, sentNickname: nickname, failed: "offline" };
      }
    },
    { errors: {}, sentNickname: "", failed: "none" },
  );
  // 고친 칸의 안내는 바로 지운다.
  const nicknameError =
    nickname === state.sentNickname ? state.errors.nickname : undefined;
  const colorError = color ? undefined : state.errors.color;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(() => submit());
      }}
      className="mt-6 flex flex-1 flex-col gap-8 border-t border-line pt-6"
    >
      <div>
        <label htmlFor="nickname" className={fieldLabel}>
          닉네임
        </label>
        <input
          id="nickname"
          type="text"
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          maxLength={MAX_NICKNAME_LENGTH}
          autoComplete="off"
          aria-invalid={nicknameError ? true : undefined}
          aria-describedby="nickname-error"
          placeholder={`닉네임을 입력하세요 (${MAX_NICKNAME_LENGTH}자까지)`}
          className={textField}
        />
        {room.isAnonymous && (
          <p className="mt-2 text-sub text-ink-soft">
            익명 방이라 아무에게도 보이지 않아요.
          </p>
        )}
        <p
          id="nickname-error"
          role="alert"
          className="mt-2 text-sub text-danger empty:hidden"
        >
          {nicknameError}
        </p>
      </div>

      <fieldset aria-describedby="color-error">
        <legend className={fieldLabel}>내 색</legend>
        <div className="mt-3 grid grid-cols-5 gap-y-4">
          {PARTICIPANT_COLORS.slice(0, room.maxPeople).map((item) => {
            const isTaken = taken.has(item.key);
            return (
              <label
                key={item.key}
                className={`relative flex flex-col items-center gap-1 ${
                  isTaken ? "opacity-30" : "press cursor-pointer"
                }`}
              >
                <input
                  type="radio"
                  name="color"
                  value={item.key}
                  checked={color === item.key}
                  disabled={isTaken}
                  onChange={() => setPicked(item.key)}
                  className="peer sr-only"
                />
                <span className="rounded-full ring-main ring-offset-2 ring-offset-paper peer-checked:ring-2 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-8 peer-focus-visible:outline-main">
                  <Dot color={item.key} size="size-11" />
                </span>
                <span
                  className={`text-sub ${
                    isTaken ? "line-through" : ""
                  } ${color === item.key ? "font-bold" : ""}`}
                >
                  {item.name}
                  {isTaken && <span className="sr-only"> 이미 고른 색</span>}
                </span>
              </label>
            );
          })}
        </div>
        <p
          id="color-error"
          role="alert"
          className="mt-3 text-sub text-danger empty:hidden"
        >
          {colorError}
        </p>
      </fieldset>

      <div className={`${bottomBar} mt-auto`}>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "들어가는 중" : "들어가기"}
        </button>
        <p role="alert" className="mt-3 text-sub text-danger empty:hidden">
          {state.failed === "down" && DOWN_RETRY}
          {state.failed === "offline" &&
            "들어가지 못했어요. 인터넷을 확인하고 다시 눌러 주세요."}
        </p>
      </div>
    </form>
  );
}
