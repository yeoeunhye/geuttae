import "server-only";
import { cache } from "react";
import { getServices } from "@/backend/bootstrap/services";
import type { RoomPreview } from "./types";

/** 화면에 보낼 방 정보. 없는 방이면 null. 한 화면에서 여러 번 불러도 DB는 한 번만 읽는다. */
export const loadRoom = cache((code: string) =>
  getServices().rooms.getView(code),
);

/** 링크 미리보기에 쓸 정보. 방 이름과 끝났는지만 꺼내서 닉네임이나 투표가 섞이지 않게 한다. */
export async function loadRoomPreview(
  code: string,
): Promise<RoomPreview | null> {
  const room = await loadRoom(code);
  return (
    room && {
      code: room.code,
      name: room.name,
      ended: room.endedText !== null,
    }
  );
}

/** 열려 있는 방 화면이 몇 초마다 불러서 다른 사람의 변경과 방이 끝났는지를 가져간다. */
export async function respondWithRoom(code: string) {
  const room = await loadRoom(code);
  const headers = { "Cache-Control": "no-store" };

  if (!room) return new Response(null, { status: 404, headers });
  return Response.json(room, { headers });
}
