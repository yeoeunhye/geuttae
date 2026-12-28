import "server-only";

// 기기를 알아보는 방법(쿠키)을 API에 이어 준다.
export {
  readAdminClient,
  rememberAdminClient,
} from "@/backend/infrastructure/device-cookie";
