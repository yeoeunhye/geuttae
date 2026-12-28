import type { Metadata } from "next";
import { CreateRoom } from "@/frontend/features/create-room/create-room";
import { TopBar } from "@/frontend/features/menu/top-bar";

export const metadata: Metadata = { title: "방 만들기" };

export default function NewRoomPage() {
  return (
    <>
      <TopBar />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-6">
        <CreateRoom />
      </main>
    </>
  );
}
