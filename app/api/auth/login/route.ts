import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { loginSchema } from "../../../../lib/validation";
import { createAccessToken, createRefreshToken } from "../../../../lib/auth";
import { jsonError, jsonSuccess } from "../../../../lib/api";

const attempts = new Map<string, { count: number; lastAttempt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60_000;

function getClientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const key = getClientKey(request);
  const now = Date.now();
  const record = attempts.get(key);
  if (record && now - record.lastAttempt < WINDOW_MS && record.count >= MAX_ATTEMPTS) {
    return jsonError(429, "RATE_LIMITED");
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    attempts.set(key, { count: (record?.count ?? 0) + 1, lastAttempt: now });
    return jsonError(401, "INVALID_CREDENTIALS");
  }

  const isValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!isValid) {
    attempts.set(key, { count: (record?.count ?? 0) + 1, lastAttempt: now });
    return jsonError(401, "INVALID_CREDENTIALS");
  }

  const accessToken = await createAccessToken({
    sub: user.id,
    email: user.email,
    name: user.name
  });
  const refreshToken = await createRefreshToken(user.id);
  attempts.delete(key);

  const response = jsonSuccess({ id: user.id, email: user.email, name: user.name });
  response.cookies.set("accessToken", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 15
  });
  response.cookies.set("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7
  });

  return response;
}
