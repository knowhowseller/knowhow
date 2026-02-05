import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { planSchema } from "../../../lib/validation";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const plans = await prisma.plan.findMany({
    where: { userId: user.id },
    orderBy: { dueDate: "asc" }
  });

  return NextResponse.json({ plans });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = planSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const plan = await prisma.plan.create({
    data: {
      userId: user.id,
      goalId: parsed.data.goalId,
      type: parsed.data.type,
      title: parsed.data.title,
      detail: parsed.data.detail,
      dueDate: new Date(parsed.data.dueDate),
      completed: parsed.data.completed ?? false
    }
  });

  return NextResponse.json({ plan }, { status: 201 });
}
