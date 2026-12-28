import "server-only";
import type { AdminClient } from "@/backend/domain/admin";
import { rankSlots } from "@/backend/domain/ranking";
import { isRoomClosed } from "@/backend/domain/room";
import { normalizeRoomCode } from "@/backend/domain/room-code";
import { checkDeadline, cleanMemo, findMemoError } from "@/backend/domain/room-input";
import type { AdminGate, PasswordRefusal } from "./admin-gate";
import type { Clock, RoomRepository } from "./ports";
import { toRoomView, type RoomView } from "./room-view";

type Refusal = PasswordRefusal | { status: "missing" };

export type CloseResult =
  // 방금 끝냈거나 이미 끝나 있던 방
  { status: "closed"; room: RoomView } | Refusal;

export type ConfirmResult =
  | { status: "confirmed"; room: RoomView }
  // 아직 투표가 끝나지 않은 방
  | { status: "open" }
  // 순위에 없는 날짜
  | { status: "invalid" }
  | Refusal;

export type EditResult =
  | { status: "saved"; room: RoomView }
  | { status: "invalid"; message: string }
  // 투표가 끝나서 마감을 바꿀 수 없는 경우
  | { status: "ended" }
  | Refusal;

export type DeleteResult = { status: "deleted" } | Refusal;

const MISSING = { status: "missing" } as const;

/** 관리자 메뉴의 일. 모두 비밀번호를 확인한 뒤에만 바꾼다. */
export function createAdminService({
  rooms,
  gate,
  clock,
}: {
  rooms: RoomRepository;
  gate: AdminGate;
  clock: Clock;
}) {
  async function findRoom(rawCode: string) {
    const code = normalizeRoomCode(rawCode);
    return code ? rooms.find(code) : null;
  }

  /** 여러 번 할 수 있는 일에 쓴다. */
  async function checkAndForget(
    code: string,
    password: string,
    client: AdminClient,
  ) {
    const refusal = await gate.check(code, password, client);
    if (!refusal) await gate.forget(code, client);
    return refusal;
  }

  async function savedResult(code: string): Promise<EditResult> {
    const room = await rooms.find(code);
    return room
      ? { status: "saved", room: toRoomView(room, clock.now()) }
      : MISSING;
  }

  return {
    /** 투표를 바로 끝낸다. 되돌리는 기능은 없다. */
    async closeVote(
      rawCode: string,
      password: string,
      client: AdminClient,
    ): Promise<CloseResult> {
      const room = await findRoom(rawCode);
      if (!room) return MISSING;
      if (isRoomClosed(room, clock.now()))
        return { status: "closed", room: toRoomView(room, clock.now()) };

      const refusal = await gate.check(room.code, password, client);
      if (refusal) return refusal;

      await rooms.close(room.code, clock.now());
      await gate.forgetAll(room.code);
      const closed = await rooms.find(room.code);
      return closed
        ? { status: "closed", room: toRoomView(closed, clock.now()) }
        : MISSING;
    },

    /**
     * 투표가 끝난 방의 약속 날짜를 정한다. 다시 부르면 새 날짜로 바뀐다.
     * 순위에 나온 칸만 받는다. 끝난 방의 선택은 바뀌지 않으므로 순위도 그대로다.
     */
    async confirmDate(
      rawCode: string,
      password: string,
      slot: string,
      client: AdminClient,
    ): Promise<ConfirmResult> {
      const room = await findRoom(rawCode);
      if (!room) return MISSING;
      if (!isRoomClosed(room, clock.now())) return { status: "open" };
      const refusal = await checkAndForget(room.code, password, client);
      if (refusal) return refusal;

      const picked = rankSlots(room.participants, room.splitHalfDay).find(
        (item) => item.slot === slot,
      );
      if (!picked) return { status: "invalid" };

      await rooms.confirm(room.code, picked.slot);
      return {
        status: "confirmed",
        room: toRoomView({ ...room, confirmedSlot: picked.slot }, clock.now()),
      };
    },

    /** 비워서 보내면 메모가 없어진다. 투표가 끝난 뒤에도 바꿀 수 있다. */
    async changeMemo(
      rawCode: string,
      password: string,
      rawMemo: string,
      client: AdminClient,
    ): Promise<EditResult> {
      const room = await findRoom(rawCode);
      if (!room) return MISSING;
      const refusal = await checkAndForget(room.code, password, client);
      if (refusal) return refusal;

      const memo = cleanMemo(rawMemo);
      const message = findMemoError(memo);
      if (message) return { status: "invalid", message };

      await rooms.saveMemo(room.code, memo || null);
      return savedResult(room.code);
    },

    /** value는 한국 시간("2027-01-05T18:00")이다. */
    async changeDeadline(
      rawCode: string,
      password: string,
      value: string,
      client: AdminClient,
    ): Promise<EditResult> {
      const room = await findRoom(rawCode);
      if (!room) return MISSING;
      if (isRoomClosed(room, clock.now())) return { status: "ended" };
      const refusal = await checkAndForget(room.code, password, client);
      if (refusal) return refusal;

      const checked = checkDeadline(value, room.endDate, clock.now());
      if (!checked.ok) return { status: "invalid", message: checked.message };

      // 비밀번호를 확인하는 사이에 끝난 방은 다시 열리면 안 된다.
      const moved = await rooms.moveDeadline(
        room.code,
        checked.deadline,
        clock.now(),
      );
      return moved ? savedResult(room.code) : { status: "ended" };
    },

    /** 투표가 끝난 방도 지울 수 있다. */
    async deleteRoom(
      rawCode: string,
      password: string,
      client: AdminClient,
    ): Promise<DeleteResult> {
      const code = normalizeRoomCode(rawCode);
      if (!code) return MISSING;
      const refusal = await gate.check(code, password, client);
      if (refusal) return refusal;

      await rooms.remove(code);
      return { status: "deleted" };
    },
  };
}
