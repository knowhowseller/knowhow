import bcrypt from "bcrypt";
import { prisma } from "../../../../lib/prisma";
import { generatePublicToken, hashPublicToken } from "../../../../lib/token";
import { registerSchema } from "../../../../lib/validation";
import { jsonError, jsonSuccess } from "../../../../lib/api";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(422, "VALIDATION_ERROR");
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return jsonError(409, "EMAIL_EXISTS");
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  const publicToken = generatePublicToken();
  const user = await prisma.user.create({
    data: {
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash,
      publicTokenHash: hashPublicToken(publicToken)
    }
  });

  return jsonSuccess(
    { id: user.id, email: user.email, name: user.name, publicToken },
    201
  );
}
