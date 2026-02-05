import { prisma } from "../../../../lib/prisma";
import { requireUser } from "../../../../lib/session";
import { goalSchema } from "../../../../lib/validation";
import { jsonError, jsonSuccess } from "../../../../lib/api";
import { parseDateOnlyToUTC } from "../../../../lib/date";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const body = await request.json();
  const parsed = goalSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const existing = await prisma.goal.findFirst({
    where: { id: params.id, userId: user.id }
  });
  if (!existing) {
    return jsonError(404, "NOT_FOUND");
  }

  const goal = await prisma.goal.update({
    where: { id: params.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      status: parsed.data.status,
      startDate: parseDateOnlyToUTC(parsed.data.startDate),
      endDate: parseDateOnlyToUTC(parsed.data.endDate)
    }
  });

  return jsonSuccess({ goal });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const existing = await prisma.goal.findFirst({
    where: { id: params.id, userId: user.id }
  });
  if (!existing) {
    return jsonError(404, "NOT_FOUND");
  }

  await prisma.goal.delete({ where: { id: existing.id } });

  return jsonSuccess({ deleted: true });
}
