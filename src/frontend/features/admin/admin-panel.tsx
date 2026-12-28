import { useState, useTransition } from "react";
import {
  changeDeadlineAction,
  changeMemoAction,
  closeVoteAction,
  confirmDateAction,
  deleteRoomAction,
} from "@/backend/api/admin-actions";
import type { RoomView } from "@/backend/api/types";
import { formatDay } from "@/backend/domain/dates";
import type { Slot } from "@/backend/domain/slots";
import {
  dangerButton,
  fieldLabel,
  primaryButton,
  secondaryButton,
  textField,
} from "@/frontend/styles/class-names";
import { DateInput } from "@/frontend/ui/date-input";
import { MemoField } from "@/frontend/ui/memo-field";
import { describeRefusal, TASKS, type Task } from "./admin-tasks";
import { SlotPicker } from "./slot-picker";
import { TaskMenu } from "./task-menu";

/** 메뉴의 관리자. 할 일을 고르고, 비밀번호를 적고, 고치거나 한 번 더 확인한다. */
export function AdminPanel({
  room,
  onClosed,
  onChanged,
  onDeleted,
}: {
  room: RoomView;
  onClosed: (room: RoomView) => void;
  /** 메모, 마감, 약속 날짜가 바뀐 뒤 */
  onChanged: (room: RoomView) => void;
  onDeleted: () => void;
}) {
  const [task, setTask] = useState<Task | null>(null);
  const [password, setPassword] = useState("");
  const [passwordDone, setPasswordDone] = useState(false);
  const [slot, setSlot] = useState<Slot | null>(room.confirmedSlot);
  const [memo, setMemo] = useState(room.memo ?? "");
  const [deadline, setDeadline] = useState(room.deadlineInput);
  // 비밀번호 칸에 보일 안내와, 그다음 화면의 칸에 보일 안내
  const [message, setMessage] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [pending, startTask] = useTransition();

  function request(task: Task) {
    switch (task) {
      case "memo":
        return changeMemoAction(room.code, password, memo);
      case "deadline":
        return changeDeadlineAction(room.code, password, deadline);
      case "close":
        return closeVoteAction(room.code, password);
      case "confirm":
        return confirmDateAction(room.code, password, slot ?? "");
      case "delete":
        return deleteRoomAction(room.code, password);
    }
  }

  function run(task: Task) {
    startTask(async () => {
      const { failed } = TASKS[task];
      try {
        const result = await request(task);
        if (result.status === "deleted") return onDeleted();
        if (result.status === "closed") return onClosed(result.room);
        if (result.status === "confirmed" || result.status === "saved")
          return onChanged(result.room);
        // 비밀번호는 맞고 적은 내용만 틀렸으면 고치던 화면에 그대로 둔다.
        if ("message" in result) {
          setEditMessage(result.message);
          return;
        }
        setMessage(describeRefusal(result, failed));
        if (result.status === "wrong") setPassword("");
      } catch {
        setMessage(failed);
      }
      setPasswordDone(false);
    });
  }

  if (!task) return <TaskMenu room={room} onPick={setTask} />;

  const text = TASKS[task];
  const back = (
    <button
      type="button"
      autoFocus={passwordDone && text.final}
      disabled={pending}
      onClick={() => {
        setEditMessage("");
        if (passwordDone) setPasswordDone(false);
        else setTask(null);
      }}
      className={secondaryButton}
    >
      취소
    </button>
  );

  if (!passwordDone)
    return (
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!password.trim()) {
            setMessage("관리자 비밀번호를 적어 주세요.");
            return;
          }
          setMessage("");
          setPasswordDone(true);
        }}
      >
        <h3 className="font-bold">
          {task === "confirm" && room.confirmedSlot
            ? "확정 날짜 바꾸기"
            : text.title}
        </h3>
        <label htmlFor="admin-password" className={`${fieldLabel} mt-4 block`}>
          관리자 비밀번호
        </label>
        <input
          id="admin-password"
          type="password"
          placeholder="비밀번호를 입력하세요"
          autoFocus
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setMessage("");
          }}
          autoComplete="off"
          aria-invalid={message ? true : undefined}
          aria-describedby="admin-message"
          className={textField}
        />
        <p
          id="admin-message"
          role="alert"
          className="mt-2 text-sub text-danger empty:hidden"
        >
          {message}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          {back}
          <button type="submit" className={primaryButton}>
            다음
          </button>
        </div>
      </form>
    );

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setEditMessage("");
        run(task);
      }}
    >
      <h3 className="font-bold">{text.question ?? text.title}</h3>
      {text.warning && (
        <p className="mt-1 text-sub text-ink-soft">{text.warning}</p>
      )}
      {task === "confirm" && (
        <SlotPicker room={room} picked={slot} onPick={setSlot} />
      )}
      {task === "memo" && (
        <div className="mt-4">
          <MemoField
            id="edit-memo"
            label="메모"
            autoFocus
            defaultValue={memo}
            message={editMessage}
            onChange={setMemo}
          />
        </div>
      )}
      {task === "deadline" && (
        <div className="mt-4">
          <label htmlFor="edit-deadline" className={fieldLabel}>
            투표 마감 (한국 시간)
          </label>
          <DateInput
            id="edit-deadline"
            type="datetime-local"
            value={deadline}
            max={`${room.endDate}T23:59`}
            onChange={(event) => {
              setDeadline(event.target.value);
              setEditMessage("");
            }}
            aria-invalid={editMessage ? true : undefined}
            aria-describedby="edit-deadline-help"
          />
          <p
            id="edit-deadline-help"
            role="status"
            className={`mt-2 text-sub ${editMessage ? "text-danger" : "text-ink-soft"}`}
          >
            {editMessage || `${formatDay(room.endDate)}까지 고를 수 있어요.`}
          </p>
        </div>
      )}
      <div
        className={`grid grid-cols-2 gap-2 ${
          task === "confirm"
            ? "sticky bottom-0 -mx-5 sheet-surface px-5 pt-3 pb-1"
            : "mt-6"
        }`}
      >
        {back}
        <button
          type="submit"
          disabled={pending || (task === "confirm" && !slot)}
          className={`${text.final ? dangerButton : primaryButton} px-2!`}
        >
          {pending ? text.working : text.submit}
        </button>
      </div>
    </form>
  );
}
