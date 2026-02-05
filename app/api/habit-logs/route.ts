import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { habitLogSchema } from "../../../lib/validation";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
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

  return NextResponse.json({ logs });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = habitLogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const log = await prisma.habitLog.upsert({
    where: {
      habitId_date: {
        habitId: parsed.data.habitId,
        date: new Date(parsed.data.date)
      }
    },
    update: {
      completed: parsed.data.completed,
      memo: parsed.data.memo,
      userId: user.id
    },
    create: {
      userId: user.id,
      habitId: parsed.data.habitId,
      date: new Date(parsed.data.date),
      completed: parsed.data.completed,
      memo: parsed.data.memo
    }
  });

  return NextResponse.json({ log }, { status: 201 });
}
