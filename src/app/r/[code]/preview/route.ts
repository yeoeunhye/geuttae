import { loadRoomPreview } from "@/backend/api/room-queries";
import { drawPreview } from "@/frontend/features/link-preview/preview-image";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/r/[code]/preview">,
) {
  const { code } = await params;
  const result = await loadRoomPreview(code);
  if (result.status === "found") return drawPreview(result.preview);

  const image = await drawPreview(null);
  // 잠깐 연결이 안 될 때의 기본 그림을 메신저가 기억하지 않게 한다.
  if (result.status === "down") image.headers.set("Cache-Control", "no-store");
  return image;
}
