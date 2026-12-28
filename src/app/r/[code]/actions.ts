"use server";

import { readAdminClient, rememberAdminClient } from "@/lib/admin-client";
import { closeRoom, type CloseResult } from "@/lib/close-room";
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
  const client = await readAdminClient();
  const result = await closeRoom(String(code), String(password), client);
  if (result.status === "wrong" || result.status === "locked")
    await rememberAdminClient(client);
  return result;
}
