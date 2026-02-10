import { prisma } from "../../../../lib/prisma";
import { requireUser } from "../../../../lib/session";
import { habitSchema } from "../../../../lib/validation";
import { jsonError, jsonSuccess } from "../../../../lib/api";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const body = await request.json();
  const parsed = habitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const existing = await prisma.habit.findFirst({
    where: { id: params.id, userId: user.id }
  });
  if (!existing) {
    return jsonError(404, "NOT_FOUND");
  }

  const habit = await prisma.habit.update({
    where: { id: params.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      frequencyType: parsed.data.frequencyType,
      targetCount: parsed.data.targetCount
    }
  });

  return jsonSuccess({ habit });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const existing = await prisma.habit.findFirst({
    where: { id: params.id, userId: user.id }
  });
  if (!existing) {
    return jsonError(404, "NOT_FOUND");
  }

  await prisma.habit.delete({ where: { id: existing.id } });

  return jsonSuccess({ deleted: true });
}
