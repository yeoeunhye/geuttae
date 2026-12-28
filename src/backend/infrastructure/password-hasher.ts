import "server-only";
import bcrypt from "bcryptjs";
import type { PasswordHasher } from "@/backend/application/ports";

export const bcryptHasher: PasswordHasher = {
  hash: (password) => bcrypt.hash(password, 10),
  matches: (password, hash) => bcrypt.compare(password, hash),
};
