import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { requireUser } from "../../../../lib/session";
import { habitSchema } from "../../../../lib/validation";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = habitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const habit = await prisma.habit.update({
    where: { id: params.id, userId: user.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      frequencyType: parsed.data.frequencyType,
      targetCount: parsed.data.targetCount
    }
  });

  return NextResponse.json({ habit });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  await prisma.habit.delete({
    where: { id: params.id, userId: user.id }
  });

  return NextResponse.json({ ok: true });
}
