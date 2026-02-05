import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { goalSchema } from "../../../lib/validation";
import { jsonError, jsonSuccess } from "../../../lib/api";
import { parseDateOnlyToUTC } from "../../../lib/date";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const goals = await prisma.goal.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" }
  });

  return jsonSuccess({ goals });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const body = await request.json();
  const parsed = goalSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const goal = await prisma.goal.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      status: parsed.data.status,
      startDate: parseDateOnlyToUTC(parsed.data.startDate),
      endDate: parseDateOnlyToUTC(parsed.data.endDate)
    }
  });

  return jsonSuccess({ goal }, 201);
}
