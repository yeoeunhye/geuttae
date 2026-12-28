"use client";

import { startTransition, useActionState, useState } from "react";
import { PARTICIPANT_COLORS } from "@/lib/colors";
import { MAX_NICKNAME_LENGTH } from "@/lib/limits";
import type { JoinErrors, Me } from "@/lib/participants";
import type { RoomView } from "@/lib/rooms";
import { Dot } from "../../dot";
import { Check } from "../../icons";
import { primaryButton, textField } from "../../styles";
import { joinRoomAction } from "./actions";

type JoinState = {
  errors: JoinErrors;
  /** 안내가 가리키는 닉네임. 고쳐 쓰기 시작하면 안내를 지우는 데 쓴다. */
  sentNickname: string;
  failed: boolean;
};

export function JoinForm({
  room,
  onReload,
  onJoined,
}: {
  room: RoomView;
  onReload: () => Promise<void>;
  onJoined: (seat: { me: Me; token: string }) => void;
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
          failed: false,
        };
      } catch {
        return { errors: {}, sentNickname: nickname, failed: true };
      }
    },
    { errors: {}, sentNickname: "", failed: false },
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
      className="mt-9 flex flex-col gap-9"
    >
      <div>
        <label htmlFor="nickname" className="font-semibold">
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
          aria-describedby="nickname-help nickname-error"
          placeholder={`${MAX_NICKNAME_LENGTH}자까지 쓸 수 있어요`}
          className={`${textField} mt-2.5`}
        />
        <p id="nickname-help" className="mt-2.5 text-sub text-ink-soft">
          {room.isAnonymous
            ? "익명 방이라 다른 사람에게는 보이지 않아요."
            : "같은 방 친구들에게 보여요."}
        </p>
        <p
          id="nickname-error"
          role="alert"
          className="mt-2 text-sub text-danger empty:hidden"
        >
          {nicknameError}
        </p>
      </div>

      <fieldset aria-describedby="color-error">
        <legend className="font-semibold">내 색 고르기</legend>
        <p className="mt-1 text-sub text-ink-soft">
          달력에서 이 색 점이 나를 나타내요.
        </p>
        <div className="mt-4 grid grid-cols-5 gap-y-4">
          {PARTICIPANT_COLORS.slice(0, room.maxPeople).map((item) => {
            const isTaken = taken.has(item.key);
            return (
              <label
                key={item.key}
                className={`relative flex flex-col items-center gap-1.5 ${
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
                <span className="rounded-full ring-ink ring-offset-3 ring-offset-paper peer-checked:ring-3 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-8 peer-focus-visible:outline-ink">
                  <Dot color={item.key} size="size-11" />
                </span>
                <span
                  className={`flex items-center text-note ${
                    isTaken ? "line-through" : ""
                  } ${color === item.key ? "font-semibold" : ""}`}
                >
                  {color === item.key && <Check className="mr-0.5 size-3.5" />}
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

      <div>
        <button
          type="submit"
          disabled={pending}
          className={primaryButton}
        >
          {pending ? "들어가는 중" : "들어가기"}
        </button>
        <p role="alert" className="mt-3 text-sub text-danger empty:hidden">
          {state.failed &&
            "들어가지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요."}
        </p>
      </div>
    </form>
  );
}
