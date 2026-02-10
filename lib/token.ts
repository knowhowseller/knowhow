import crypto from "crypto";

export function generatePublicToken(byteLength = 32) {
  return crypto.randomBytes(byteLength).toString("hex");
}

export function hashPublicToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
