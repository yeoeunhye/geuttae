// 화면이 받는 값의 모양. 화면은 application을 직접 부르지 않고 여기에서 타입만 가져간다.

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
export type { SaveResult } from "@/backend/application/vote-service";
