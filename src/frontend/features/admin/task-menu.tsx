import type { RoomView } from "@/backend/api/types";
import { ChevronRight } from "@/frontend/ui/icons";
import { TASKS, type Task } from "./admin-tasks";

/** 관리자가 할 수 있는 일의 목록 */
export function TaskMenu({
  room,
  onPick,
}: {
  room: RoomView;
  onPick: (task: Task) => void;
}) {
  const ended = room.endedText !== null;
  return (
    <div className="-mt-3 divide-y divide-line">
      <TaskButton title={TASKS.memo.title} onClick={() => onPick("memo")} />
      <TaskButton
        title={TASKS.deadline.title}
        note={ended ? "투표가 끝나서 바꿀 수 없어요." : undefined}
        onClick={() => onPick("deadline")}
      />
      {!ended && (
        <TaskButton
          title={TASKS.close.title}
          onClick={() => onPick("close")}
        />
      )}
      <TaskButton
        title={room.confirmedSlot ? "확정 날짜 바꾸기" : TASKS.confirm.title}
        note={
          !ended
            ? "투표가 끝난 뒤에 할 수 있어요."
            : room.ranking.length === 0
              ? "순위에 나온 날짜가 없어요."
              : undefined
        }
        onClick={() => onPick("confirm")}
      />
      <TaskButton
        title={TASKS.delete.title}
        danger
        onClick={() => onPick("delete")}
      />
    </div>
  );
}

function TaskButton({
  title,
  note,
  danger = false,
  onClick,
}: {
  title: string;
  /** 지금 할 수 없는 까닭. 있으면 누를 수 없다. */
  note?: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={note !== undefined}
      onClick={onClick}
      className={`press flex min-h-14 w-full items-center justify-between py-2 text-left ${
        danger ? "text-danger" : note ? "text-ink-soft" : ""
      }`}
    >
      <span>
        {title}
        {note && <span className="block text-sub">{note}</span>}
      </span>
      {!note && <ChevronRight className="size-5 text-ink-soft" />}
    </button>
  );
}
