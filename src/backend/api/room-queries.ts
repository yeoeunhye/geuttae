import "server-only";
import { io } from "next/cache";
import { cache } from "react";
import { getServices } from "@/backend/bootstrap/services";
import { orDown } from "./down";
import type { RoomPreview } from "./types";

/** 화면에 보낼 방 정보. 한 화면에서 여러 번 불러도 DB는 한 번만 읽는다. */
export const loadRoom = cache(async (code: string) => {
  // Next.js가 화면 틀을 미리 그릴 때는 여기서 멈춘다. 멈추지 않으면 그때 끊긴 요청을
  // 아래에서 연결 문제로 잘못 안다.
  await io();
  return orDown(async () => {
    const room = await getServices().rooms.getView(code);
    return room
      ? { status: "found" as const, room }
      : { status: "missing" as const };
  });
});

/** 링크 미리보기에 쓸 정보. 방 이름과 끝났는지만 꺼내서 닉네임이나 투표가 섞이지 않게 한다. */
export async function loadRoomPreview(code: string) {
  const result = await loadRoom(code);
  if (result.status !== "found") return result;

  const { room } = result;
  const preview: RoomPreview = {
    code: room.code,
    name: room.name,
    ended: room.endedText !== null,
  };
  return { status: "found" as const, preview };
}

/** 열려 있는 방 화면이 몇 초마다 불러서 다른 사람의 변경과 방이 끝났는지를 가져간다. */
export async function respondWithRoom(code: string) {
  const result = await loadRoom(code);
  const headers = { "Cache-Control": "no-store" };

  if (result.status === "found") return Response.json(result.room, { headers });
  // 화면은 404면 없어진 방, 503이면 잠깐 연결이 안 되는 것으로 안다.
  return new Response(null, {
    status: result.status === "missing" ? 404 : 503,
    headers,
  });
}
