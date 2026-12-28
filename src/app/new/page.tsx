import type { Metadata } from "next";
import { CreateRoom } from "./create-room";

export const metadata: Metadata = { title: "방 만들기" };

export default function NewRoomPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-3">
      <CreateRoom />
    </main>
  );
}
