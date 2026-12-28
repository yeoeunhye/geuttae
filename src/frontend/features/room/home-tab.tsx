import type { RoomView } from "@/backend/api/types";
import { describeSlot } from "@/backend/domain/slots";
import { useRoomLink } from "@/frontend/hooks/use-room-link";
import { CopyList } from "@/frontend/ui/copy-list";
import { ParticipantList } from "./participant-list";
import { RoomIntro, RoomMemo } from "./room-intro";

export function HomeTab({
  room,
  myColor,
}: {
  room: RoomView;
  myColor: string | null;
}) {
  const link = useRoomLink(room.code);
  const joined = room.participants.length;
  return (
    <>
      {room.confirmedSlot && (
        <section className="mb-6 rounded-xl bg-water p-4 text-on-water">
          <h2 className="text-sub">약속 날짜</h2>
          <p className="text-display font-bold">
            {describeSlot(room.confirmedSlot)}
          </p>
        </section>
      )}

      <RoomIntro room={room} />
      <div className="mt-6 border-t border-line pt-3">
        <CopyList
          items={[
            { label: "방 코드", value: room.code },
            { label: "링크", value: link },
          ]}
          toastAbove="tabs"
        />
      </div>

      {/* 메모가 길어도 방 코드와 링크가 밀려 내려가지 않게 그 아래에 둔다. */}
      {room.memo && (
        <div className="mt-3 border-t border-line pt-6">
          <RoomMemo memo={room.memo} />
        </div>
      )}

      <section
        className={`${room.memo ? "mt-6" : "mt-3"} border-t border-line pt-6`}
      >
        <h2 className="flex justify-between font-bold">
          참여자
          <span className="text-sub font-normal text-ink-soft">
            {joined}/{room.maxPeople}명
          </span>
        </h2>
        <p className="text-sub text-ink-soft">
          {joined === 0
            ? "아직 들어온 사람이 없어요"
            : room.votedCount === joined
              ? `${joined}명 모두 투표했어요`
              : `${joined}명 중 ${room.votedCount}명 투표했어요`}
        </p>
        <ParticipantList room={room} myColor={myColor} />
      </section>
    </>
  );
}
