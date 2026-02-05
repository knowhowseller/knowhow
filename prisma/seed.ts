import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { generatePublicToken } from "../lib/token";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      name: "데모 사용자",
      passwordHash,
      publicToken: generatePublicToken()
    }
  });

  await prisma.goal.create({
    data: {
      userId: user.id,
      title: "운동 습관 만들기",
      description: "주 3회 이상 운동",
      status: "IN_PROGRESS",
      startDate: new Date(),
      endDate: new Date(new Date().setMonth(new Date().getMonth() + 1))
    }
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
