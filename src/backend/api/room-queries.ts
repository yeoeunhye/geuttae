import "server-only";
import { getServices } from "@/backend/bootstrap/services";

/** 화면에 보낼 방 정보. 없는 방이면 null. */
export async function loadRoom(code: string) {
  return getServices().rooms.getView(code);
}

/** 열려 있는 방 화면이 몇 초마다 불러서 다른 사람의 변경과 방이 끝났는지를 가져간다. */
export async function respondWithRoom(code: string) {
  const room = await loadRoom(code);
  const headers = { "Cache-Control": "no-store" };

  if (!room) return new Response(null, { status: 404, headers });
  return Response.json(room, { headers });
}
