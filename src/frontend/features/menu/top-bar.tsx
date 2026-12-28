"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { Menu } from "@/frontend/ui/icons";
import { Logo } from "@/frontend/ui/logo";
import { MenuPanel, type MenuView } from "./menu-panel";

/** 모든 화면 위에 고정된 막대. 방 안에서는 설정과 관리자가 메뉴에 더해진다. */
export function TopBar({
  roomCode = null,
  views = [],
  showLogo = true,
}: {
  roomCode?: string | null;
  views?: MenuView[];
  /** 로고가 화면에 이미 크게 있는 첫 화면에서만 끈다. */
  showLogo?: boolean;
}) {
  const [open, setOpen] = useState(false);

  // Next.js는 떠난 화면을 기억해 둔다. 돌아왔을 때 메뉴가 열려 있지 않게 닫는다.
  useLayoutEffect(() => () => setOpen(false), []);

  return (
    <header className="sticky top-0 z-20 h-(--bar-top) bg-paper pt-[env(safe-area-inset-top)] shadow-[0_1px_0_var(--line)]">
      <div className="mx-auto flex h-13 max-w-5xl items-center justify-between pr-2 pl-5">
        {showLogo && (
          <Link
            href="/"
            aria-label="그때"
            className="press -ml-2 flex h-11 items-center px-2"
          >
            <Logo height={28} />
          </Link>
        )}
        <button
          type="button"
          aria-label="메뉴"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
          className="press ml-auto grid size-11 place-items-center"
        >
          <Menu className="size-6" />
        </button>
      </div>
      {open && (
        <MenuPanel
          roomCode={roomCode}
          views={views}
          onClose={() => setOpen(false)}
        />
      )}
    </header>
  );
}
