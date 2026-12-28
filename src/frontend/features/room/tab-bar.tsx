import type { ComponentType } from "react";
import { HomeIcon, RankIcon, VoteIcon } from "@/frontend/ui/icons";

export type Tab = "home" | "vote" | "rank";

const TABS: { tab: Tab; title: string; Icon: ComponentType<{ className?: string }> }[] =
  [
    { tab: "rank", title: "순위", Icon: RankIcon },
    { tab: "home", title: "홈", Icon: HomeIcon },
    { tab: "vote", title: "투표", Icon: VoteIcon },
  ];

/** 방 화면 아래에 고정된 탭. 넓은 화면에서는 위쪽 막대 가운데로 올라간다. */
export function TabBar({
  current,
  unsaved,
  onChange,
}: {
  current: Tab;
  /** 적용하지 않은 투표가 있으면 투표 탭에 점을 찍어 알려 준다. */
  unsaved: boolean;
  onChange: (tab: Tab) => void;
}) {
  return (
    <nav
      aria-label="방 화면"
      className="fixed inset-x-0 bottom-0 z-20 bg-paper pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_var(--line)] lg:inset-x-auto lg:top-[env(safe-area-inset-top)] lg:bottom-auto lg:left-1/2 lg:-translate-x-1/2 lg:pb-0 lg:shadow-none"
    >
      <ul className="mx-auto flex h-15 max-w-md lg:h-13">
        {TABS.map(({ tab, title, Icon }) => (
          <li key={tab} className="flex-1 lg:w-26">
            <button
              type="button"
              aria-current={tab === current ? "page" : undefined}
              onClick={() => onChange(tab)}
              className={`press flex size-full flex-col items-center justify-center gap-1 text-tiny lg:flex-row lg:gap-2 lg:text-sub ${
                tab === current ? "font-bold text-main" : "text-ink-soft"
              }`}
            >
              <span className="relative">
                <Icon className="size-6 lg:size-5" />
                {tab === "vote" && unsaved && (
                  <span className="absolute -top-1 -right-1 size-2 rounded-full bg-danger" />
                )}
              </span>
              {title}
              {tab === "vote" && unsaved && (
                <span className="sr-only">적용 전인 투표가 있어요</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
