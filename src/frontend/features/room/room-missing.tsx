import Link from "next/link";
import { TopBar } from "@/frontend/features/menu/top-bar";
import { primaryButton } from "@/frontend/styles/class-names";
import { ForgetRoom } from "./forget-room";

/** 코드가 틀렸거나 삭제된 방 */
export function RoomMissing({ code }: { code: string }) {
  return (
    <>
      <TopBar />
      <ForgetRoom code={code.toUpperCase()} />
      <main className="mx-auto w-full max-w-md px-5 pt-6">
        <h1 className="text-title font-bold">없는 방이에요</h1>
        <p className="mt-1 text-ink-soft">코드나 링크를 다시 확인해 주세요.</p>
        <Link href="/" className={`${primaryButton} mt-8`}>
          처음으로
        </Link>
      </main>
    </>
  );
}
