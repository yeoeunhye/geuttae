import { loadRoomPreview } from "@/backend/api/room-queries";
import { drawPreview } from "@/frontend/features/link-preview/preview-image";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/r/[code]/preview">,
) {
  const { code } = await params;
  return drawPreview(await loadRoomPreview(code));
}
