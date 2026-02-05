import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { jsonError, jsonSuccess } from "../../../lib/api";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  return jsonSuccess({ tokenIssuedAt: user.tokenIssuedAt.toISOString() });
}
