import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { habitLogSchema } from "../../../lib/validation";
import { jsonError, jsonSuccess } from "../../../lib/api";
import { parseDateOnlyToUTC } from "../../../lib/date";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const { searchParams } = new URL(request.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");

  const logs = await prisma.habitLog.findMany({
    where: {
      userId: user.id,
      date: start && end ? { gte: new Date(start), lte: new Date(end) } : undefined
    },
    orderBy: { date: "desc" }
  });

  return jsonSuccess({ logs });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const body = await request.json();
  const parsed = habitLogSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const date = parseDateOnlyToUTC(parsed.data.date);
  const log = await prisma.habitLog.upsert({
    where: {
      userId_habitId_date: {
        userId: user.id,
        habitId: parsed.data.habitId,
        date
      }
    },
    update: {
      completed: parsed.data.completed,
      memo: parsed.data.memo
    },
    create: {
      userId: user.id,
      habitId: parsed.data.habitId,
      date,
      completed: parsed.data.completed,
      memo: parsed.data.memo
    }
  });

  return jsonSuccess({ log }, 201);
}
