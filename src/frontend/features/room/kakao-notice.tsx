import { useState, useSyncExternalStore } from "react";
import { openInDefaultBrowser, readKakaoDevice } from "@/frontend/lib/kakao-browser";
import { confirmLeave } from "@/frontend/lib/leave-check";
import { buildEditLink, buildRoomLink } from "@/frontend/lib/room-links";
import { Close } from "@/frontend/ui/icons";

const CLOSED_KEY = "geuttae:kakao-notice-closed";
/** 이만큼 지나도 카톡 화면이 그대로면 열리지 않은 것으로 본다. */
const OPEN_WAIT_MS = 2000;

const neverChanges = () => () => {};

/** 카톡 안 브라우저에서만 보이는 안내. 닫아도, 그대로 둬도 투표는 할 수 있다. */
export function KakaoNotice({
  code,
  token,
}: {
  code: string;
  /** 이미 들어온 사람이면 토큰. 새 브라우저에서도 같은 자리로 열어 준다. */
  token: string | null;
}) {
  const device = useSyncExternalStore(neverChanges, readKakaoDevice, () => null);
  const wasClosed = useSyncExternalStore(neverChanges, readClosed, () => true);
  const [closed, setClosed] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!device || wasClosed || closed) return null;

  function open() {
    if (!confirmLeave()) return;
    setFailed(false);
    openInDefaultBrowser(
      token ? buildEditLink(code, token) : buildRoomLink(code),
    );
    const timer = setTimeout(() => setFailed(true), OPEN_WAIT_MS);
    // 다른 앱으로 넘어갔으면 열린 것이다.
    document.addEventListener("visibilitychange", () => clearTimeout(timer), {
      once: true,
    });
  }

  return (
    <aside aria-label="카톡 안내" className="bg-fill">
      <div className="mx-auto flex max-w-md items-start pl-5 text-sub">
        <div className="min-w-0 flex-1 pt-3">
          <p className={device === "phone" ? undefined : "pb-3"}>
            카톡은 내 자리를 따로 기억해요. 기본 브라우저로 열면 다음에도 바로
            들어와요.
          </p>
          {device === "phone" && (
            <button
              type="button"
              onClick={open}
              className="press flex min-h-11 items-center font-bold text-main"
            >
              기본 브라우저로 열기
            </button>
          )}
          <p role="status" className="pb-3 text-ink-soft empty:hidden">
            {failed &&
              (token
                ? "열리지 않았다면 메뉴의 설정에서 내 수정 링크를 복사해 기본 브라우저에 붙여 넣어 주세요."
                : "열리지 않았다면 카톡 메뉴에서 다른 브라우저로 열기를 눌러 주세요.")}
          </p>
        </div>
        <button
          type="button"
          aria-label="안내 닫기"
          onClick={() => {
            setClosed(true);
            saveClosed();
          }}
          className="press mr-2 grid size-11 shrink-0 place-items-center text-ink-soft"
        >
          <Close />
        </button>
      </div>
    </aside>
  );
}

function readClosed() {
  try {
    return localStorage.getItem(CLOSED_KEY) !== null;
  } catch {
    return false; // 저장소를 막아 둔 브라우저
  }
}

function saveClosed() {
  try {
    localStorage.setItem(CLOSED_KEY, "1");
  } catch {
    // 저장하지 못하면 다음에 한 번 더 보일 뿐이다.
  }
}
