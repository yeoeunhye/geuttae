import { useState, useTransition } from "react";
import { renameMeAction } from "@/backend/api/participant-actions";
import type { Me, RoomView } from "@/backend/api/types";
import { MAX_NICKNAME_LENGTH } from "@/backend/domain/participant";
import type { Seat } from "@/frontend/lib/seat";
import {
  fieldLabel,
  secondaryButton,
  textField,
} from "@/frontend/styles/class-names";
import { DOWN_RETRY } from "@/frontend/ui/down-notice";

export function NicknameForm({
  room,
  seat,
  onRenamed,
}: {
  room: RoomView;
  seat: Seat;
  onRenamed: (me: Me) => void;
}) {
  const [nickname, setNickname] = useState(seat.me.nickname);
  const [error, setError] = useState("");
  const [renamed, setRenamed] = useState(false);
  const [pending, startRename] = useTransition();
  const ended = room.endedText !== null;

  function rename() {
    setError("");
    startRename(async () => {
      try {
        const result = await renameMeAction(room.code, seat.token, nickname);
        if (result.status === "renamed") {
          setNickname(result.me.nickname);
          setRenamed(true);
          onRenamed(result.me);
        } else if (result.status === "invalid") {
          setError(result.message);
        } else if (result.status === "down") {
          setError(DOWN_RETRY);
        } else {
          setError(
            result.status === "denied"
              ? "내 자리를 확인하지 못했어요. 새로고침해 주세요."
              : "투표가 끝나서 바꿀 수 없어요.",
          );
        }
      } catch {
        setError("바꾸지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.");
      }
    });
  }

  if (ended)
    return (
      <section>
        <h3 className={fieldLabel}>내 닉네임</h3>
        <p className="mt-1 wrap-anywhere">{seat.me.nickname}</p>
        <p className="mt-1 text-sub text-ink-soft">
          투표가 끝나서 바꿀 수 없어요.
        </p>
      </section>
    );

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        rename();
      }}
    >
      <label htmlFor="new-nickname" className={fieldLabel}>
        내 닉네임
      </label>
      <div className="flex items-end gap-4">
        <input
          id="new-nickname"
          type="text"
          value={nickname}
          onChange={(event) => {
            setNickname(event.target.value);
            setError("");
            setRenamed(false);
          }}
          maxLength={MAX_NICKNAME_LENGTH}
          placeholder="닉네임을 입력하세요"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby="new-nickname-message"
          className={textField}
        />
        <button
          type="submit"
          disabled={pending || nickname.trim() === seat.me.nickname}
          className={`${secondaryButton} h-11! w-auto! shrink-0`}
        >
          바꾸기
        </button>
      </div>
      <p
        id="new-nickname-message"
        role="status"
        className={`mt-2 text-sub empty:hidden ${error ? "text-danger" : "text-ink-soft"}`}
      >
        {error ||
          (renamed
            ? "바꿨어요."
            : room.isAnonymous && "익명 방이라 아무에게도 보이지 않아요.")}
      </p>
    </form>
  );
}
