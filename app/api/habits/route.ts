import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { habitSchema } from "../../../lib/validation";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const habits = await prisma.habit.findMany({
    where: { userId: user.id },
    include: { logs: true },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({ habits });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = habitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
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

  return NextResponse.json({ habit }, { status: 201 });
}
