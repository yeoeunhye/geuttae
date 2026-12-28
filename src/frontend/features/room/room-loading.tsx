import { TopBar } from "@/frontend/features/menu/top-bar";

export function RoomLoading() {
  return (
    <>
      <TopBar />
      <main className="mx-auto w-full max-w-md px-5 pt-6 text-ink-soft">
        방을 여는 중
      </main>
    </>
  );
}
