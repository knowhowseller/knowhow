import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { generatePublicToken } from "../../../../lib/token";
import { registerSchema } from "../../../../lib/validation";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return NextResponse.json({ error: "EMAIL_EXISTS" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  const user = await prisma.user.create({
    data: {
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash,
      publicToken: generatePublicToken()
    }
  });

  return NextResponse.json({ id: user.id, email: user.email, name: user.name }, { status: 201 });
}
