import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { generatePublicToken, hashPublicToken } from "../lib/token";
import { parseDateOnlyToUTC } from "../lib/date";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);
  const publicToken = generatePublicToken();
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      name: "데모 사용자",
      passwordHash,
      publicTokenHash: hashPublicToken(publicToken)
    }
  });

  const goal = await prisma.goal.create({
    data: {
      userId: user.id,
      title: "운동 습관 만들기",
      description: "주 3회 이상 운동",
      status: "IN_PROGRESS",
      startDate: parseDateOnlyToUTC("2024-06-01"),
      endDate: parseDateOnlyToUTC("2024-07-01")
    }
  });

  const habits = await prisma.habit.createMany({
    data: [
      {
        userId: user.id,
        title: "물 2L 마시기",
        frequencyType: "DAILY",
        targetCount: 7
      },
      {
        userId: user.id,
        title: "운동하기",
        frequencyType: "WEEKLY",
        targetCount: 3
      },
      {
        userId: user.id,
        title: "독서 30분",
        frequencyType: "DAILY",
        targetCount: 7
      }
    ]
  });

  const habitRecords = await prisma.habit.findMany({ where: { userId: user.id } });
  const today = new Date();
  const dateStrings = [0, 1, 2].map((offset) => {
    const copy = new Date(today);
    copy.setUTCDate(copy.getUTCDate() - offset);
    return copy.toISOString().slice(0, 10);
  });

  await prisma.habitLog.createMany({
    data: habitRecords.flatMap((habit) =>
      dateStrings.map((dateStr, index) => ({
        userId: user.id,
        habitId: habit.id,
        date: parseDateOnlyToUTC(dateStr),
        completed: index % 2 === 0,
        memo: index === 0 ? "시드 데이터" : null
      }))
    )
  });

  await prisma.plan.create({
    data: {
      userId: user.id,
      goalId: goal.id,
      type: "DAY",
      title: "오늘 운동 계획",
      dueDate: parseDateOnlyToUTC(dateStrings[0]),
      completed: false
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
