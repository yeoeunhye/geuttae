import { respondWithRoom } from "@/backend/api/room-queries";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/rooms/[code]">,
) {
  const { code } = await params;
  return respondWithRoom(code);
}
