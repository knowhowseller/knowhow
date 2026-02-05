import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { habitSchema } from "../../../lib/validation";
import { jsonError, jsonSuccess } from "../../../lib/api";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const habits = await prisma.habit.findMany({
    where: { userId: user.id },
    include: { logs: true },
    orderBy: { createdAt: "desc" }
  });

  return jsonSuccess({ habits });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const body = await request.json();
  const parsed = habitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const habit = await prisma.habit.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      frequencyType: parsed.data.frequencyType,
      targetCount: parsed.data.targetCount
    }
  });

  return jsonSuccess({ habit }, 201);
}
