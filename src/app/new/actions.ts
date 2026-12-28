"use server";

import { parseRoomInput, type RoomInputErrors } from "@/lib/room-input";
import { createRoom } from "@/lib/rooms";

export type CreateRoomState =
  | { status: "idle" }
  | { status: "invalid"; errors: RoomInputErrors }
  | { status: "failed" }
  | { status: "created"; name: string; code: string; adminPassword: string };

export async function createRoomAction(
  formData: FormData,
): Promise<CreateRoomState> {
  const parsed = parseRoomInput(formData, new Date());
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors };

  try {
    const { code, adminPassword } = await createRoom(parsed.data);
    return { status: "created", name: parsed.data.name, code, adminPassword };
  } catch (error) {
    // 자세한 원인은 서버 로그에만 남기고 화면에는 보내지 않는다.
    console.error(error);
    return { status: "failed" };
  }
}
