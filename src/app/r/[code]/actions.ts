"use server";

import type { AdminClient } from "@/lib/admin-attempts";
import { readAdminClient, rememberAdminClient } from "@/lib/admin-client";
import { closeRoom, type CloseResult } from "@/lib/close-room";
import { deleteRoom, type DeleteResult } from "@/lib/delete-room";
import {
  findMe,
  joinRoom,
  type JoinResult,
  type Me,
} from "@/lib/participants";
import { saveSelections, type SaveResult } from "@/lib/selections";

export async function joinRoomAction(
  code: string,
  nickname: string,
  color: string,
): Promise<JoinResult> {
  return joinRoom(String(code), String(nickname), String(color));
}

export async function findMeAction(
  code: string,
  token: string,
): Promise<Me | null> {
  return findMe(String(code), String(token));
}

export async function saveSelectionsAction(
  code: string,
  token: string,
  slots: string[],
): Promise<SaveResult> {
  return saveSelections(String(code), String(token), slots);
}

export async function closeRoomAction(
  code: string,
  password: string,
): Promise<CloseResult> {
  return asAdmin((client) => closeRoom(String(code), String(password), client));
}

export async function deleteRoomAction(
  code: string,
  password: string,
): Promise<DeleteResult> {
  return asAdmin((client) =>
    deleteRoom(String(code), String(password), client),
  );
}

/** 틀린 기기를 다음에도 알아볼 수 있게 기억해 둔다. */
async function asAdmin<Result extends { status: string }>(
  run: (client: AdminClient) => Promise<Result>,
) {
  const client = await readAdminClient();
  const result = await run(client);
  if (result.status === "wrong" || result.status === "locked")
    await rememberAdminClient(client);
  return result;
}
