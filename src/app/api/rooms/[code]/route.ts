import { getRoom, toRoomView } from "@/lib/rooms";

/** 열려 있는 방 화면이 몇 초마다 불러서 다른 사람의 변경과 방이 끝났는지를 가져간다. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/rooms/[code]">,
) {
  const { code } = await params;
  const room = await getRoom(code);
  const headers = { "Cache-Control": "no-store" };

  if (!room) return new Response(null, { status: 404, headers });
  return Response.json(toRoomView(room), { headers });
}
