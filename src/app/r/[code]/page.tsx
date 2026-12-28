import type { Metadata } from "next";
import { Suspense } from "react";
import { loadRoom, loadRoomPreview } from "@/backend/api/room-queries";
import { buildRoomMetadata } from "@/frontend/features/link-preview/preview-text";
import { RoomClient } from "@/frontend/features/room/room-client";
import { RoomLoading } from "@/frontend/features/room/room-loading";
import { RoomMissing } from "@/frontend/features/room/room-missing";

export async function generateMetadata({
  params,
}: PageProps<"/r/[code]">): Promise<Metadata> {
  const { code } = await params;
  const room = await loadRoomPreview(code);
  return {
    // 없는 방은 layout.tsx의 서비스 기본 미리보기를 그대로 쓴다.
    ...(room ? buildRoomMetadata(room) : { title: "없는 방" }),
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
  const room = await loadRoom(code);
  return room ? (
    <RoomClient key={room.code} initialRoom={room} />
  ) : (
    <RoomMissing code={code} />
  );
}
