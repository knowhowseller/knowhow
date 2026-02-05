import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { planSchema } from "../../../lib/validation";
import { jsonError, jsonSuccess } from "../../../lib/api";
import { parseDateOnlyToUTC } from "../../../lib/date";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const plans = await prisma.plan.findMany({
    where: { userId: user.id },
    orderBy: { dueDate: "asc" }
  });

  return jsonSuccess({ plans });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const body = await request.json();
  const parsed = planSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const plan = await prisma.plan.create({
    data: {
      userId: user.id,
      goalId: parsed.data.goalId,
      type: parsed.data.type,
      title: parsed.data.title,
      detail: parsed.data.detail,
      dueDate: parseDateOnlyToUTC(parsed.data.dueDate),
      completed: parsed.data.completed ?? false
    }
  });

  return jsonSuccess({ plan }, 201);
}
