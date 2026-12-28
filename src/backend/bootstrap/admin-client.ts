import "server-only";
import type { AdminClient } from "@/backend/domain/admin";
import * as deviceCookie from "@/backend/infrastructure/device-cookie";
import { isDeployed } from "./env";

// 기기를 알아보는 방법(쿠키)을 API에 이어 준다.
export const readAdminClient = deviceCookie.readAdminClient;

export function rememberAdminClient(client: AdminClient) {
  return deviceCookie.rememberAdminClient(client, isDeployed());
}
