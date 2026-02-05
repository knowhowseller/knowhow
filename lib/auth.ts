import { SignJWT, jwtVerify } from "jose";

const accessSecret = new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret");
const refreshSecret = new TextEncoder().encode(process.env.REFRESH_SECRET || "dev-refresh-secret");

export interface AuthPayload {
  sub: string;
  email: string;
  name: string;
}

export async function createAccessToken(payload: AuthPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(accessSecret);
}

export async function createRefreshToken(userId: string) {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(refreshSecret);
}

export async function verifyAccessToken(token: string) {
  try {
    const { payload } = await jwtVerify<AuthPayload>(token, accessSecret);
    return payload;
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, refreshSecret);
    return payload;
  } catch {
    return null;
  }
}
