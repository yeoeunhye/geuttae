"use client";

import { useEffect } from "react";
import { forgetRoom } from "@/frontend/lib/seat-storage";

/** 없어진 방을 이 기기의 내 방 목록에서도 지운다. */
export function ForgetRoom({ code }: { code: string }) {
  useEffect(() => forgetRoom(code), [code]);
  return null;
}
