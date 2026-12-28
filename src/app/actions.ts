"use server";

import { getRoom } from "@/lib/rooms";

export type EnterRoomState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "found"; code: string };

export async function findRoomAction(rawCode: string): Promise<EnterRoomState> {
  if (!rawCode.trim())
    return { status: "error", message: "방 코드를 적어 주세요." };

  const room = await getRoom(rawCode);
  if (!room)
    return {
      status: "error",
      message: "없는 방 코드예요. 코드를 다시 확인해 주세요.",
    };
  return { status: "found", code: room.code };
}
