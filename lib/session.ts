import { cookies } from "next/headers";
import { verifyAccessToken } from "./auth";
import { prisma } from "./prisma";

export async function requireUser() {
  const token = cookies().get("accessToken")?.value;
  if (!token) {
    return null;
  }

  const payload = await verifyAccessToken(token);
  if (!payload?.sub) {
    return null;
  }

  return prisma.user.findUnique({ where: { id: payload.sub } });
}
