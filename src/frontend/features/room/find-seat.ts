import { findMeAction } from "@/backend/api/participant-actions";
import { readLinkToken } from "@/frontend/lib/room-links";
import type { Seat } from "@/frontend/lib/seat";
import { readSavedToken } from "@/frontend/lib/seat-storage";

/** 이 기기가 방에서 어떤 상태인지 */
export type Phase =
  | { name: "checking" }
  | { name: "failed" }
  | { name: "guest"; brokenLink: boolean }
  | { name: "member"; seat: Seat }
  // 이미 자리가 있는 기기에서 다른 사람의 수정 링크를 연 경우
  | { name: "choose"; saved: Seat; linked: Seat };

async function findSeat(code: string, token: string | null) {
  const me = token ? await findMeAction(code, token) : null;
  return me && token ? { me, token } : null;
}

/** 링크의 토큰과 이 기기에 저장된 토큰으로 내 자리를 찾는다. */
export async function resolvePhase(code: string): Promise<Phase> {
  const linkToken = readLinkToken();
  const savedToken = readSavedToken(code);

  const linked = await findSeat(code, linkToken);
  const saved =
    savedToken === linkToken ? linked : await findSeat(code, savedToken);

  if (linked && saved && linked.token !== saved.token)
    return { name: "choose", saved, linked };

  const seat = linked ?? saved;
  if (seat) return { name: "member", seat };
  return { name: "guest", brokenLink: linkToken !== null };
}
