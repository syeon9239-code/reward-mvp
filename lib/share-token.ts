import crypto from "node:crypto";

export function createShareToken(): string {
  return crypto.randomBytes(10).toString("base64url");
}
