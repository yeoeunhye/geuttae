import type { Me, RoomView } from "@/backend/api/types";
import type { Seat } from "@/frontend/lib/seat";
import { EditLink } from "./edit-link";
import { LeaveRoom } from "./leave-room";
import { NicknameForm } from "./nickname-form";

/** 메뉴의 설정. 이 방에서 내 자리에만 해당하는 것들이다. */
export function SettingsPanel({
  room,
  seat,
  onRenamed,
  onLeave,
}: {
  room: RoomView;
  seat: Seat;
  onRenamed: (me: Me) => void;
  onLeave: () => void;
}) {
  return (
    <div className="flex flex-col divide-y divide-line [&>*]:pt-3 [&>*]:pb-5 [&>*:first-child]:pt-0">
      <NicknameForm room={room} seat={seat} onRenamed={onRenamed} />
      <EditLink code={room.code} token={seat.token} />
      <LeaveRoom onLeave={onLeave} />
    </div>
  );
}
