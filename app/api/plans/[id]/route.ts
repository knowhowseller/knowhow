import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { requireUser } from "../../../../lib/session";
import { planSchema } from "../../../../lib/validation";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = planSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const plan = await prisma.plan.update({
    where: { id: params.id, userId: user.id },
    data: {
      goalId: parsed.data.goalId,
      type: parsed.data.type,
      title: parsed.data.title,
      detail: parsed.data.detail,
      dueDate: new Date(parsed.data.dueDate),
      completed: parsed.data.completed ?? false
    }
  });

  return NextResponse.json({ plan });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  await prisma.plan.delete({
    where: { id: params.id, userId: user.id }
  });

  return NextResponse.json({ ok: true });
}
