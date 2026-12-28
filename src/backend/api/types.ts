// 화면이 받는 값의 모양. 화면은 application을 직접 부르지 않고 여기에서 타입만 가져간다.

/** 서버가 DB에 연결하지 못했다. */
export type Down = { status: "down" };

export type { PasswordRefusal } from "@/backend/application/admin-gate";
export type {
  CloseResult,
  ConfirmResult,
  DeleteResult,
  EditResult,
} from "@/backend/application/admin-service";
export type {
  JoinErrors,
  JoinResult,
  Me,
  RenameResult,
} from "@/backend/application/participant-service";
export type { CreateRoomResult } from "@/backend/application/room-service";
export type { RoomView } from "@/backend/application/room-view";
/** 링크 미리보기에 나가도 되는 값. 메신저 로봇도 읽으므로 이것 말고는 넣지 않는다. */
export type RoomPreview = { code: string; name: string; ended: boolean };
export type { SaveResult } from "@/backend/application/vote-service";
