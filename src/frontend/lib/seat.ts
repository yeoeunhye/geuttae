import type { Me } from "@/backend/api/types";

/** 이 기기의 자리. 토큰은 투표를 저장할 때 본인인지 확인하는 데 쓴다. */
export type Seat = { me: Me; token: string };
