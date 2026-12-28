"use server";

import { getServices } from "@/backend/bootstrap/services";
import type { RoomField } from "@/backend/domain/room-input";
import { orDown } from "./down";
import { loadRoom } from "./room-queries";
import type { CreateRoomResult, Down } from "./types";

export type EnterRoomState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "found"; code: string }
  | Down;

export async function findRoomAction(rawCode: string): Promise<EnterRoomState> {
  const code = String(rawCode);
  if (!code.trim())
    return { status: "error", message: "방 코드를 적어 주세요." };

  const result = await loadRoom(code);
  if (result.status === "missing")
    return {
      status: "error",
      message: "없는 방 코드예요. 코드를 다시 확인해 주세요.",
    };
  return result.status === "down"
    ? result
    : { status: "found", code: result.room.code };
}

export type CreateRoomState =
  | { status: "idle" }
  | { status: "failed" }
  | Down
  | CreateRoomResult;

export async function createRoomAction(
  formData: FormData,
): Promise<CreateRoomState> {
  const text = (field: RoomField) => {
    const value = formData.get(field);
    return typeof value === "string" ? value : "";
  };

  try {
    return await orDown(() =>
      getServices().rooms.create({
        name: text("name"),
        memo: text("memo"),
        maxPeople: text("maxPeople"),
        startDate: text("startDate"),
        endDate: text("endDate"),
        identity: text("identity"),
        unit: text("unit"),
        deadline: text("deadline"),
      }),
    );
  } catch (error) {
    // 자세한 원인은 서버 로그에만 남기고 화면에는 보내지 않는다.
    console.error(error);
    return { status: "failed" };
  }
}
