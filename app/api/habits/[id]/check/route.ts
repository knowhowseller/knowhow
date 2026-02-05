import { prisma } from "../../../../../lib/prisma";
import { requireUser } from "../../../../../lib/session";
import { habitLogSchema } from "../../../../../lib/validation";
import { jsonError, jsonSuccess } from "../../../../../lib/api";
import { parseDateOnlyToUTC } from "../../../../../lib/date";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const body = await request.json();
  const parsed = habitLogSchema.safeParse({ ...body, habitId: params.id });
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const habit = await prisma.habit.findFirst({
    where: { id: params.id, userId: user.id }
  });
  if (!habit) {
    return jsonError(404, "NOT_FOUND");
  }

  const date = parseDateOnlyToUTC(parsed.data.date);
  const log = await prisma.habitLog.upsert({
    where: {
      userId_habitId_date: {
        userId: user.id,
        habitId: habit.id,
        date
      }
    },
    create: {
      userId: user.id,
      habitId: habit.id,
      date,
      completed: parsed.data.completed,
      memo: parsed.data.memo
    },
    update: {
      completed: parsed.data.completed,
      memo: parsed.data.memo
    }
  });

  return jsonSuccess({ log });
}
