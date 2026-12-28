import "server-only";
import type { Clock } from "@/backend/application/ports";

/** 마감은 항상 서버 시계로 판단한다. */
export const systemClock: Clock = { now: () => new Date() };
