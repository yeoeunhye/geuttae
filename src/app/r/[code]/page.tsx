import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getRoom, toRoomView } from "@/lib/rooms";
import { primaryButton } from "../../styles";
import { RoomClient } from "./room-client";

export const metadata: Metadata = {
  title: "약속 방 | 그때",
  // 방 주소를 아는 사람만 들어와야 하므로 검색에 나오지 않게 한다.
  robots: { index: false },
};

export default function RoomPage({ params }: PageProps<"/r/[code]">) {
  return (
    <main className="flex flex-1 flex-col px-5 pt-6 lg:pt-10">
      <Suspense fallback={<p className="mx-auto w-full max-w-md text-ink-soft">
            방을 여는 중이에요.
          </p>}>
        {params.then(({ code }) => (
          <RoomLoader code={code} />
        ))}
      </Suspense>
    </main>
  );
}

async function RoomLoader({ code }: { code: string }) {
  const room = await getRoom(code);

  if (!room)
    return (
      <Notice title="없는 방이에요">
        방 코드나 링크를 다시 확인해 주세요.
      </Notice>
    );

  return <RoomClient key={room.code} initialRoom={toRoomView(room)} />;
}

function Notice({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md pt-4">
      <h1 className="text-large font-bold">{title}</h1>
      <p className="mt-1.5 text-ink-soft">{children}</p>
      <Link
        href="/"
        className={`${primaryButton} mt-8`}
      >
        처음으로
      </Link>
    </div>
  );
}
