import { prisma } from "../../../../lib/prisma";
import { requireUser } from "../../../../lib/session";
import { planSchema } from "../../../../lib/validation";
import { jsonError, jsonSuccess } from "../../../../lib/api";
import { parseDateOnlyToUTC } from "../../../../lib/date";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const body = await request.json();
  const parsed = planSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const existing = await prisma.plan.findFirst({
    where: { id: params.id, userId: user.id }
  });
  if (!existing) {
    return jsonError(404, "NOT_FOUND");
  }

  const plan = await prisma.plan.update({
    where: { id: params.id },
    data: {
      goalId: parsed.data.goalId,
      type: parsed.data.type,
      title: parsed.data.title,
      detail: parsed.data.detail,
      dueDate: parseDateOnlyToUTC(parsed.data.dueDate),
      completed: parsed.data.completed ?? false
    }
  });

  return jsonSuccess({ plan });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const existing = await prisma.plan.findFirst({
    where: { id: params.id, userId: user.id }
  });
  if (!existing) {
    return jsonError(404, "NOT_FOUND");
  }

  await prisma.plan.delete({ where: { id: existing.id } });

  return jsonSuccess({ deleted: true });
}
