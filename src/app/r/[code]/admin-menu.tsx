import { useEffect, useRef, useState, useTransition } from "react";
import type { PasswordRefusal } from "@/lib/admin-password";
import type { RoomView } from "@/lib/rooms";
import { ChevronRight, Close } from "../../icons";
import {
  dangerButton,
  primaryButton,
  secondaryButton,
  textField,
} from "../../styles";
import { closeRoomAction, deleteRoomAction } from "./actions";

type Task = "close" | "delete";

const TASKS: Record<
  Task,
  {
    title: string;
    question: string;
    warning: string;
    confirm: string;
    working: string;
    failed: string;
  }
> = {
  close: {
    title: "투표 종료하기",
    question: "투표를 종료할까요?",
    warning: "종료하면 되돌릴 수 없어요. 모두에게 결과가 보여요.",
    confirm: "종료하기",
    working: "종료하는 중",
    failed: "투표를 종료하지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
  },
  delete: {
    title: "방 삭제하기",
    question: "방을 삭제할까요?",
    warning: "삭제하면 되돌릴 수 없어요. 참여자와 투표도 모두 지워져요.",
    confirm: "삭제하기",
    working: "삭제하는 중",
    failed: "방을 삭제하지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
  },
};

function describe(
  refusal: PasswordRefusal | { status: "missing" },
  failed: string,
) {
  switch (refusal.status) {
    case "wrong":
      return `비밀번호가 달라요. ${refusal.triesLeft}번 더 틀리면 이 기기는 5분 동안 막혀요.`;
    case "locked":
      return `여러 번 틀려서 잠깐 막았어요. ${refusal.minutesLeft}분 뒤에 다시 해 주세요.`;
    case "missing":
      return "이미 없는 방이에요. 새로고침해 주세요.";
    case "busy":
      return failed;
  }
}

/** 관리자 버튼과 메뉴. 할 일을 고르고, 비밀번호를 적고, 한 번 더 확인한다. */
export function AdminMenu({
  code,
  ended,
  onClosed,
  onDeleted,
}: {
  code: string;
  ended: boolean;
  onClosed: (room: RoomView) => void;
  onDeleted: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="press -mr-2 h-11 shrink-0 px-2 text-sub font-bold text-deep"
      >
        관리자
      </button>
      {open && (
        <AdminDialog
          code={code}
          ended={ended}
          onClosed={onClosed}
          onDeleted={onDeleted}
          onDismiss={() => setOpen(false)}
        />
      )}
    </>
  );
}

function AdminDialog({
  code,
  ended,
  onClosed,
  onDeleted,
  onDismiss,
}: {
  code: string;
  ended: boolean;
  onClosed: (room: RoomView) => void;
  onDeleted: () => void;
  onDismiss: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [password, setPassword] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTask] = useTransition();
  const text = task && TASKS[task];

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
    // 닫기 버튼에 테두리가 생긴 채로 열리지 않게 창 전체에 초점을 둔다.
    dialogRef.current?.focus();
  }, []);

  function run(task: Task) {
    startTask(async () => {
      const { failed } = TASKS[task];
      try {
        const result =
          task === "close"
            ? await closeRoomAction(code, password)
            : await deleteRoomAction(code, password);
        if (result.status === "deleted") {
          onDeleted();
          return;
        }
        if (result.status === "closed") {
          onClosed(result.room);
          dialogRef.current?.close();
          return;
        }
        setMessage(describe(result, failed));
        if (result.status === "wrong") setPassword("");
      } catch {
        setMessage(failed);
      }
      setConfirming(false);
    });
  }

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby="admin-title"
      onClose={onDismiss}
      onCancel={(event) => {
        if (pending) event.preventDefault();
      }}
      // 휴대폰 자판이 올라와도 버튼이 가려지지 않게 위쪽에 띄운다.
      className="mx-auto mt-[10dvh] mb-auto w-86 max-w-[calc(100vw-2rem)] rounded-[1.25rem] sheet-surface p-5 text-ink outline-none backdrop:bg-black/40"
    >
      {!text ? (
        <>
          <div className="flex items-center justify-between">
            <h2 id="admin-title" className="text-title font-bold">
              관리자
            </h2>
            <button
              type="button"
              aria-label="닫기"
              onClick={() => dialogRef.current?.close()}
              className="press -my-2 -mr-2.5 grid size-11 place-items-center text-ink-soft"
            >
              <Close />
            </button>
          </div>
          <div className="mt-2 -mb-2 divide-y divide-line">
            {!ended && (
              <TaskButton
                title={TASKS.close.title}
                onClick={() => setTask("close")}
              />
            )}
            <TaskButton
              title={TASKS.delete.title}
              danger
              onClick={() => setTask("delete")}
            />
          </div>
        </>
      ) : confirming ? (
        <>
          <h2 id="admin-title" className="text-title font-bold">
            {text.question}
          </h2>
          <p className="mt-1.5 text-ink-soft">{text.warning}</p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              type="button"
              autoFocus
              disabled={pending}
              onClick={() => setConfirming(false)}
              className={secondaryButton}
            >
              취소
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => run(task)}
              className={`${dangerButton} px-2!`}
            >
              {pending ? text.working : text.confirm}
            </button>
          </div>
        </>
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
        >
          <h2 id="admin-title" className="text-title font-bold">
            {text.title}
          </h2>
          <label
            htmlFor="admin-password"
            className="mt-4 block text-sub font-bold"
          >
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
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className={secondaryButton}
            >
              닫기
            </button>
            <button type="submit" className={primaryButton}>
              다음
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}

function TaskButton({
  title,
  danger = false,
  onClick,
}: {
  title: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`press flex h-14 w-full items-center justify-between font-medium ${
        danger ? "text-danger" : ""
      }`}
    >
      {title}
      <ChevronRight className="size-5 opacity-60" />
    </button>
  );
}
