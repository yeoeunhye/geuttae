import type { RoomView } from "@/backend/api/types";

/** 방 이름과 마감. 들어가기 전 화면과 홈 탭이 함께 쓴다. */
export function RoomIntro({ room }: { room: RoomView }) {
  const ended = room.endedText !== null;
  const shortText = (room.endedText ?? room.deadlineText).replace(/^\d+년 /, "");
  return (
    <div>
      <h1 className="text-title font-bold wrap-anywhere">{room.name}</h1>
      <p className="mt-1 text-sub text-ink-soft">
        {ended ? `${shortText}에` : shortText}{" "}
        <span className="whitespace-nowrap">
          {ended ? "투표 종료" : "투표 마감"}
        </span>
        {room.timeLeftText && (
          <span className="block">{room.timeLeftText}</span>
        )}
      </p>
    </div>
  );
}

/** 메모는 글자로만 보여 준다. 주소가 적혀 있어도 링크로 만들지 않는다. */
export function RoomMemo({ memo }: { memo: string }) {
  return <p className="whitespace-pre-wrap wrap-anywhere">{memo}</p>;
}
