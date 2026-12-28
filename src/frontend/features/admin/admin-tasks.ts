import type { PasswordRefusal } from "@/backend/api/types";
import { DOWN_RETRY } from "@/frontend/ui/down-notice";

export type Task = "memo" | "deadline" | "close" | "confirm" | "delete";

export const TASKS: Record<
  Task,
  {
    title: string;
    /** 비밀번호 다음 화면의 제목. 없으면 title을 그대로 쓴다. */
    question?: string;
    warning?: string;
    submit: string;
    working: string;
    failed: string;
    /** 되돌릴 수 없는 일 */
    final?: boolean;
  }
> = {
  memo: {
    title: "메모 고치기",
    submit: "저장",
    working: "저장하는 중",
    failed: "메모를 저장하지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
  },
  deadline: {
    title: "마감 시각 바꾸기",
    submit: "저장",
    working: "저장하는 중",
    failed: "마감 시각을 바꾸지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
  },
  close: {
    title: "투표 종료하기",
    question: "투표를 종료할까요?",
    warning: "모두에게 결과가 보이고, 다시 열 수 없어요.",
    submit: "종료",
    working: "종료하는 중",
    failed: "투표를 종료하지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
    final: true,
  },
  confirm: {
    title: "최종 날짜 확정",
    question: "약속 날짜",
    submit: "이 날로 확정",
    working: "확정하는 중",
    failed: "날짜를 확정하지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
  },
  delete: {
    title: "방 삭제하기",
    question: "방을 삭제할까요?",
    warning: "참여자와 투표도 모두 지워지고, 되돌릴 수 없어요.",
    submit: "삭제",
    working: "삭제하는 중",
    failed: "방을 삭제하지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
    final: true,
  },
};

/** 하지 못한 까닭을 화면에 보일 글로 바꾼다. */
export function describeRefusal(
  refusal: PasswordRefusal | { status: "missing" | "open" | "ended" | "invalid" | "down" },
  failed: string,
) {
  switch (refusal.status) {
    case "wrong":
      return `비밀번호가 달라요. ${refusal.triesLeft}번 더 틀리면 이 기기는 5분 동안 막혀요.`;
    case "locked":
      return `여러 번 틀려서 잠깐 막았어요. ${refusal.minutesLeft}분 뒤에 다시 해 주세요.`;
    case "missing":
      return "이미 없는 방이에요. 새로고침해 주세요.";
    case "open":
      return "투표가 끝난 뒤에 확정할 수 있어요.";
    case "ended":
      return "투표가 끝나서 마감 시각을 바꿀 수 없어요.";
    case "down":
      return DOWN_RETRY;
    case "invalid":
    case "busy":
      return failed;
  }
}
