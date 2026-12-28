"use server";

import { getServices } from "@/backend/bootstrap/services";
import { orDown } from "./down";
import type { Down, SaveResult } from "./types";

export async function applyVoteAction(
  code: string,
  token: string,
  slots: string[],
): Promise<SaveResult | Down> {
  return orDown(() =>
    getServices().votes.apply(String(code), String(token), slots),
  );
}
