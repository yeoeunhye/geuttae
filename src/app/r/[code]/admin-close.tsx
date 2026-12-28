import { useEffect, useRef, useState, useTransition } from "react";
import type { CloseResult } from "@/lib/close-room";
import type { RoomView } from "@/lib/rooms";
import { dangerButton, primaryButton, secondaryButton, textField } from "../../styles";
import { closeRoomAction } from "./actions";

const FAILED = "방을 끝내지 못했어요. 잠시 뒤에 다시 눌러 주세요.";

function describe(result: Exclude<CloseResult, { status: "closed" }>) {
  switch (result.status) {
    case "wrong":
      return `비밀번호가 달라요. ${result.triesLeft}번 더 틀리면 이 기기는 잠깐 막혀요.`;
    case "locked":
      return `비밀번호를 여러 번 틀려서 잠깐 막았어요. ${result.minutesLeft}분 뒤에 다시 해 주세요.`;
    case "missing":
      return "방을 찾지 못했어요. 새로고침해 주세요.";
    case "busy":
      return FAILED;
  }
}

/** 관리자 버튼과, 비밀번호를 받아 방을 끝내는 창 */
export function AdminClose({
  code,
  onClosed,
}: {
  code: string;
  onClosed: (room: RoomView) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="press h-11 shrink-0 rounded-full bg-fill px-4 text-sub font-semibold"
      >
        관리자
      </button>
      {open && (
        <AdminDialog
          code={code}
          onClosed={onClosed}
          onDismiss={() => setOpen(false)}
        />
      )}
    </>
  );
}

function AdminDialog({
  code,
  onClosed,
  onDismiss,
}: {
  code: string;
  onClosed: (room: RoomView) => void;
  onDismiss: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [password, setPassword] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startClosing] = useTransition();

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

  function close() {
    startClosing(async () => {
      try {
        const result = await closeRoomAction(code, password);
        if (result.status === "closed") {
          onClosed(result.room);
          return;
        }
        setMessage(describe(result));
        if (result.status === "wrong") setPassword("");
      } catch {
        setMessage(FAILED);
      }
      setConfirming(false);
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="admin-title"
      onClose={onDismiss}
      onCancel={(event) => {
        if (pending) event.preventDefault();
      }}
      // 휴대폰 자판이 올라와도 버튼이 가려지지 않게 위쪽에 띄운다.
      className="mx-auto mt-[10dvh] mb-auto w-86 max-w-[calc(100vw-2rem)] rounded-[1.25rem] sheet-surface p-0 text-ink backdrop:bg-black/40"
    >
      {confirming ? (
        <div className="p-5">
          <h2 id="admin-title" className="text-title font-bold text-balance">
            정말 끝낼까요? 되돌릴 수 없어요
          </h2>
          <p className="mt-2 text-sub text-ink-soft">
            끝내면 아무도 날짜를 바꿀 수 없고, 모두에게 결과가 보여요.
          </p>
          <button
            type="button"
            disabled={pending}
            onClick={close}
            className={`${dangerButton} mt-6`}
          >
            {pending ? "끝내는 중" : "방 끝내기"}
          </button>
          <button
            type="button"
            autoFocus
            disabled={pending}
            onClick={() => setConfirming(false)}
            className={`${secondaryButton} mt-2`}
          >
            취소
          </button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!password.trim()) {
              setMessage("관리자 비밀번호를 적어 주세요.");
              return;
            }
            setMessage("");
            setConfirming(true);
          }}
          className="p-5"
        >
          <h2 id="admin-title" className="text-title font-bold text-balance">
            지금 방 끝내기
          </h2>
          <p className="mt-1 text-sub text-ink-soft">
            방을 만든 사람만 끝낼 수 있어요.
          </p>
          <label htmlFor="admin-password" className="mt-5 block text-sub font-semibold">
            관리자 비밀번호
          </label>
          <input
            id="admin-password"
            type="password"
            autoFocus
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setMessage("");
            }}
            autoComplete="off"
            aria-invalid={message ? true : undefined}
            aria-describedby="admin-message"
            className={`${textField} mt-2`}
          />
          <p
            id="admin-message"
            role="alert"
            className="mt-2 text-sub text-danger empty:hidden"
          >
            {message}
          </p>
          <button
            type="submit"
            className={`${primaryButton} mt-5`}
          >
            다음
          </button>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={`${secondaryButton} mt-2`}
          >
            닫기
          </button>
        </form>
      )}
    </dialog>
  );
}
