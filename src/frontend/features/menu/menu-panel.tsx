import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { listMyRooms } from "@/frontend/lib/seat-storage";
import { ChevronDown, ChevronLeft, ChevronRight, Close } from "@/frontend/ui/icons";
import { EnterRoom } from "./enter-room";

export type MenuView = {
  title: string;
  /** close를 부르면 메뉴 전체가 닫힌다. */
  render: (close: () => void) => ReactNode;
};

// 방이 많아도 아래 항목이 밀려나지 않게 먼저 보여 주는 개수
const FIRST_ROOMS = 5;

/** 오른쪽에서 나오는 메뉴. 항목을 누르면 같은 자리에서 그 항목의 화면으로 바뀐다. */
export function MenuPanel({
  roomCode,
  views,
  onClose,
}: {
  /** 지금 보고 있는 방 */
  roomCode: string | null;
  views: MenuView[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState<string | null>(null);
  const [rooms] = useState(listMyRooms);
  const [allRooms, setAllRooms] = useState(false);
  const hiddenRooms = allRooms ? 0 : Math.max(rooms.length - FIRST_ROOMS, 0);

  const enterView: MenuView = {
    title: "다른 방 들어가기",
    render: (onFound) => (
      <EnterRoom id="menu-room-code" autoFocus onFound={onFound} />
    ),
  };
  const view = [enterView, ...views].find((item) => item.title === title);

  function close() {
    dialogRef.current?.close();
  }

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

  // 화면이 바뀌면 초점이 사라진 버튼에 남지 않게 한다. 입력 칸이 초점을 가져갔으면 그대로 둔다.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.contains(document.activeElement?.closest("input") ?? null))
      dialog?.focus();
    dialog?.scrollTo(0, 0);
  }, [title]);

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby="menu-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="side-sheet sheet-surface p-0 text-ink outline-none backdrop:bg-black/40"
    >
      <div className="flex min-h-full flex-col pr-[env(safe-area-inset-right)]">
        <div className="sticky top-0 z-1 flex sheet-surface pt-[env(safe-area-inset-top)] pr-2 pl-5">
          {view && (
            <button
              type="button"
              aria-label="메뉴로 돌아가기"
              onClick={() => setTitle(null)}
              className="press -ml-4 grid h-13 w-11 place-items-center text-ink-soft"
            >
              <ChevronLeft />
            </button>
          )}
          <h2
            id="menu-title"
            className="flex-1 self-center font-bold"
          >
            {view?.title ?? "메뉴"}
          </h2>
          <button
            type="button"
            aria-label="닫기"
            onClick={close}
            className="press grid h-13 w-11 place-items-center text-ink-soft"
          >
            <Close />
          </button>
        </div>

        <div className="flex flex-1 flex-col px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {view ? (
            view.render(onClose)
          ) : (
            <>
              <h3 className="text-sub text-ink-soft">내 방</h3>
              {rooms.length === 0 ? (
                <p className="mt-1">
                  아직 들어간 방이 없어요.
                </p>
              ) : (
                <ul className="mt-1">
                  {rooms.slice(0, rooms.length - hiddenRooms).map(({ code, name }) => (
                    <li key={code}>
                      <Link
                        href={`/r/${code}`}
                        prefetch={false}
                        aria-current={code === roomCode ? "page" : undefined}
                        onClick={close}
                        className="press flex min-h-12 items-center justify-between gap-3 py-2"
                      >
                        <span className="min-w-0 wrap-anywhere">
                          {name ?? code}
                        </span>
                        {code === roomCode ? (
                          <span className="shrink-0 text-sub font-bold text-main">
                            지금 방
                          </span>
                        ) : (
                          <span className="shrink-0 text-sub text-ink-soft">
                            {name && code}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {hiddenRooms > 0 && (
                <button
                  type="button"
                  onClick={() => setAllRooms(true)}
                  className="press flex min-h-11 items-center gap-1 self-start text-sub text-ink-soft"
                >
                  {hiddenRooms}개 더 보기
                  <ChevronDown className="size-5" />
                </button>
              )}
              <div className="mt-4 divide-y divide-line border-t border-line">
                <button
                  type="button"
                  onClick={() => setTitle(enterView.title)}
                  className={menuRow}
                >
                  {enterView.title}
                  <ChevronRight className="size-5 text-ink-soft" />
                </button>
                <Link href="/new" onClick={close} className={menuRow}>
                  방 만들기
                  <ChevronRight className="size-5 text-ink-soft" />
                </Link>
                {views.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setTitle(item.title)}
                    className={menuRow}
                  >
                    {item.title}
                    <ChevronRight className="size-5 text-ink-soft" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

const menuRow =
  "press flex h-14 w-full items-center justify-between";
