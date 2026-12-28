import type { Metadata } from "next";
import { CreateRoom } from "./create-room";

export const metadata: Metadata = { title: "방 만들기 | 그때" };

export default function NewRoomPage() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-3 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <CreateRoom />
    </main>
  );
}
