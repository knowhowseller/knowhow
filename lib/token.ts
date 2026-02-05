import crypto from "crypto";

export function generatePublicToken(byteLength = 32) {
  return crypto.randomBytes(byteLength).toString("hex");
}
