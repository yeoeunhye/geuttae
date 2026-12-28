import type { Metadata } from "next";
import { Suspense } from "react";
import { loadRoom, loadRoomPreview } from "@/backend/api/room-queries";
import { buildRoomMetadata } from "@/frontend/features/link-preview/preview-text";
import { RoomClient } from "@/frontend/features/room/room-client";
import { RoomDown } from "@/frontend/features/room/room-down";
import { RoomLoading } from "@/frontend/features/room/room-loading";
import { RoomMissing } from "@/frontend/features/room/room-missing";

export async function generateMetadata({
  params,
}: PageProps<"/r/[code]">): Promise<Metadata> {
  const { code } = await params;
  const result = await loadRoomPreview(code);
  return {
    // 없는 방이거나 연결이 안 되면 layout.tsx의 서비스 기본 미리보기를 그대로 쓴다.
    ...(result.status === "found" && buildRoomMetadata(result.preview)),
    ...(result.status === "missing" && { title: "없는 방" }),
    // 방 주소를 아는 사람만 들어와야 하므로 검색에 나오지 않게 한다.
    robots: { index: false, follow: false },
  };
}

export default function RoomPage({ params }: PageProps<"/r/[code]">) {
  return (
    <Suspense fallback={<RoomLoading />}>
      {params.then(({ code }) => (
        <RoomLoader code={code} />
      ))}
    </Suspense>
  );
}

async function RoomLoader({ code }: { code: string }) {
  const result = await loadRoom(code);
  switch (result.status) {
    case "found":
      return <RoomClient key={result.room.code} initialRoom={result.room} />;
    case "missing":
      return <RoomMissing code={code} />;
    case "down":
      return <RoomDown />;
  }
}
