import "server-only";
import { createHash, createHmac, randomBytes, randomInt } from "node:crypto";
import type { Secrets } from "@/backend/application/ports";

export function createSecrets(secretKey: string): Secrets {
  return {
    randomText: (chars, length) =>
      Array.from({ length }, () => chars[randomInt(chars.length)]).join(""),
    newToken: () => randomBytes(32).toString("base64url"),
    // 토큰은 충분히 길고 무작위라서 bcrypt 없이 SHA-256 해시로 저장해도 거꾸로 알아낼 수 없다.
    hashToken: (token) => createHash("sha256").update(token).digest("hex"),
    // IP는 종류가 적어서 그냥 해시하면 거꾸로 찾을 수 있다. 비밀 키를 섞는다.
    clientKey: (kind, value) =>
      `${kind}:${createHmac("sha256", secretKey).update(value).digest("hex")}`,
  };
}
