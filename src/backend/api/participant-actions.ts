"use server";

import { getServices } from "@/backend/bootstrap/services";
import { orDown } from "./down";
import type { Down, JoinResult, Me, RenameResult } from "./types";

// 브라우저는 어떤 값이든 보낼 수 있다. 타입을 믿지 않고 글자로 바꿔서 넘긴다.

export async function joinRoomAction(
  code: string,
  nickname: string,
  color: string,
): Promise<JoinResult | Down> {
  return orDown(() =>
    getServices().participants.join(
      String(code),
      String(nickname),
      String(color),
    ),
  );
}

export async function findMeAction(
  code: string,
  token: string,
): Promise<Me | Down | null> {
  return orDown(() =>
    getServices().participants.findMe(String(code), String(token)),
  );
}

export async function renameMeAction(
  code: string,
  token: string,
  nickname: string,
): Promise<RenameResult | Down> {
  return orDown(() =>
    getServices().participants.rename(
      String(code),
      String(token),
      String(nickname),
    ),
  );
}
