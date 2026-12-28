"use server";

import {
  readAdminClient,
  rememberAdminClient,
} from "@/backend/bootstrap/admin-client";
import { getServices } from "@/backend/bootstrap/services";
import type { AdminClient } from "@/backend/domain/admin";
import { orDown } from "./down";
import type {
  CloseResult,
  ConfirmResult,
  DeleteResult,
  Down,
  EditResult,
} from "./types";

type AdminService = ReturnType<typeof getServices>["admin"];

export async function changeMemoAction(
  code: string,
  password: string,
  memo: string,
): Promise<EditResult | Down> {
  return asAdmin((admin, client) =>
    admin.changeMemo(String(code), String(password), String(memo), client),
  );
}

export async function changeDeadlineAction(
  code: string,
  password: string,
  deadline: string,
): Promise<EditResult | Down> {
  return asAdmin((admin, client) =>
    admin.changeDeadline(
      String(code),
      String(password),
      String(deadline),
      client,
    ),
  );
}

export async function closeVoteAction(
  code: string,
  password: string,
): Promise<CloseResult | Down> {
  return asAdmin((admin, client) =>
    admin.closeVote(String(code), String(password), client),
  );
}

export async function confirmDateAction(
  code: string,
  password: string,
  slot: string,
): Promise<ConfirmResult | Down> {
  return asAdmin((admin, client) =>
    admin.confirmDate(String(code), String(password), String(slot), client),
  );
}

export async function deleteRoomAction(
  code: string,
  password: string,
): Promise<DeleteResult | Down> {
  return asAdmin((admin, client) =>
    admin.deleteRoom(String(code), String(password), client),
  );
}

/** 틀린 기기를 다음에도 알아볼 수 있게 기억해 둔다. */
async function asAdmin<Result extends { status: string }>(
  run: (admin: AdminService, client: AdminClient) => Promise<Result>,
) {
  const client = await readAdminClient();
  const result = await orDown(() => run(getServices().admin, client));
  if (result.status === "wrong" || result.status === "locked")
    await rememberAdminClient(client);
  return result;
}
