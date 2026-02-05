import { prisma } from "../../../../lib/prisma";
import { requireUser } from "../../../../lib/session";
import { generatePublicToken, hashPublicToken } from "../../../../lib/token";
import { jsonError, jsonSuccess } from "../../../../lib/api";

export async function POST() {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const newToken = generatePublicToken();
  await prisma.user.update({
    where: { id: user.id },
    data: { publicTokenHash: hashPublicToken(newToken), tokenIssuedAt: new Date() }
  });

  return jsonSuccess({ publicToken: newToken });
}
