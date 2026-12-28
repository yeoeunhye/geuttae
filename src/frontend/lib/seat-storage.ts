// 이 기기에서 들어간 방을 브라우저에 보관한다. 방마다 재입장용 토큰과, 목록에 보여 줄 방 이름을 둔다.

const TOKEN_PREFIX = "geuttae:token:";
const ROOM_PREFIX = "geuttae:room:";

export type MyRoom = {
  code: string;
  /** 이름을 남기기 전에 들어간 방이면 null */
  name: string | null;
  /** 마지막으로 연 시각 */
  openedAt: number;
};

export function readSavedToken(code: string) {
  try {
    return localStorage.getItem(TOKEN_PREFIX + code);
  } catch {
    return null; // 저장소를 막아 둔 브라우저
  }
}

export function saveSeat(code: string, token: string, roomName: string) {
  try {
    localStorage.setItem(TOKEN_PREFIX + code, token);
    localStorage.setItem(
      ROOM_PREFIX + code,
      JSON.stringify({ name: roomName, openedAt: Date.now() }),
    );
  } catch {
    // 저장하지 못해도 지금 화면에서는 계속 쓸 수 있다.
  }
}

export function forgetRoom(code: string) {
  try {
    localStorage.removeItem(TOKEN_PREFIX + code);
    localStorage.removeItem(ROOM_PREFIX + code);
  } catch {
    // 저장소를 막아 둔 브라우저라면 지울 것도 없다.
  }
}

/** 이 기기에서 들어간 방. 최근에 연 방이 먼저다. */
export function listMyRooms(): MyRoom[] {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(TOKEN_PREFIX))
      .map((key) => {
        const code = key.slice(TOKEN_PREFIX.length);
        return { code, ...readRoomLabel(code) };
      })
      .sort((a, b) => b.openedAt - a.openedAt);
  } catch {
    return [];
  }
}

function readRoomLabel(code: string): Omit<MyRoom, "code"> {
  try {
    const saved = JSON.parse(localStorage.getItem(ROOM_PREFIX + code) ?? "");
    return { name: String(saved.name), openedAt: Number(saved.openedAt) || 0 };
  } catch {
    return { name: null, openedAt: 0 };
  }
}
