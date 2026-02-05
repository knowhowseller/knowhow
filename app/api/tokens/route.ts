import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { generatePublicToken } from "../../../lib/token";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  return NextResponse.json({ publicToken: user.publicToken });
}

export async function POST() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { publicToken: generatePublicToken() }
  });

  return NextResponse.json({ publicToken: updated.publicToken });
}
