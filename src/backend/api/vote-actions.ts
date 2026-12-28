"use server";

import { getServices } from "@/backend/bootstrap/services";
import type { SaveResult } from "./types";

export async function applyVoteAction(
  code: string,
  token: string,
  slots: string[],
): Promise<SaveResult> {
  return getServices().votes.apply(String(code), String(token), slots);
}
