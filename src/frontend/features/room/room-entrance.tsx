import type { RoomView } from "@/backend/api/types";
import type { Seat } from "@/frontend/lib/seat";
import { primaryButton } from "@/frontend/styles/class-names";
import { DOWN_RETRY } from "@/frontend/ui/down-notice";
import { ChooseSeat } from "./choose-seat";
import type { Phase } from "./find-seat";
import { JoinForm } from "./join-form";
import { RoomIntro, RoomMemo } from "./room-intro";

/** 아직 자리가 없는 사람이 보는 화면. 내 자리를 찾고, 없으면 입장 칸을 보여 준다. */
export function RoomEntrance({
  room,
  phase,
  onReload,
  onRetry,
  onChoose,
  onJoined,
}: {
  room: RoomView;
  phase: Phase;
  onReload: () => Promise<void>;
  onRetry: () => void;
  onChoose: (seat: Seat) => void;
  onJoined: (seat: Seat) => void;
}) {
  return (
    <>
      <RoomIntro room={room} />
      {room.memo && (
        <div className="mt-4">
          <RoomMemo memo={room.memo} />
        </div>
      )}

      {phase.name === "checking" && (
        <p className="mt-8 text-ink-soft">내 자리를 찾는 중</p>
      )}

      {phase.name === "failed" && (
        <div className="mt-8">
          <h2 className="font-bold">
            내 자리를 확인하지 못했어요
          </h2>
          <p className="mt-1 text-ink-soft">
            {phase.down ? DOWN_RETRY : "인터넷을 확인하고 다시 눌러 주세요."}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className={`${primaryButton} mt-6`}
          >
            다시 확인하기
          </button>
        </div>
      )}

      {phase.name === "choose" && (
        <ChooseSeat
          saved={phase.saved}
          linked={phase.linked}
          onChoose={onChoose}
        />
      )}

      {phase.name === "guest" && (
        <>
          {phase.brokenLink && (
            <p role="alert" className="mt-8 text-sub text-danger">
              이 수정 링크로는 자리를 찾지 못했어요. 링크를 끝까지 복사했는지
              확인해 주세요.
            </p>
          )}
          {room.participants.length >= room.maxPeople ? (
            <section className="mt-8">
              <h2 className="font-bold">인원이 다 찼어요</h2>
              <p className="mt-1 text-ink-soft">
                이미 들어온 적이 있다면 전에 쓴 기기나 내 수정 링크로 열어
                주세요.
              </p>
            </section>
          ) : (
            <JoinForm
              room={room}
              onReload={onReload}
              onJoined={onJoined}
            />
          )}
        </>
      )}
    </>
  );
}
