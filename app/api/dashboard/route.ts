import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import { calculateWeeklyCompletion, calculateWeeklyTarget, calculateStreak } from "../../../lib/metrics";

function startOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay() || 7;
  if (day !== 1) {
    d.setHours(-24 * (day - 1));
  }
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekStart = startOfWeek(new Date());

  const [habits, plans, goals] = await Promise.all([
    prisma.habit.findMany({
      where: { userId: user.id },
      include: {
        logs: {
          where: {
            date: { gte: weekStart }
          }
        }
      }
    }),
    prisma.plan.findMany({
      where: {
        userId: user.id,
        type: { in: ["WEEK", "DAY"] },
        dueDate: { gte: weekStart }
      }
    }),
    prisma.goal.findMany({ where: { userId: user.id } })
  ]);

  const todayPlans = plans.filter((plan) => {
    const due = new Date(plan.dueDate);
    due.setHours(0, 0, 0, 0);
    return due.getTime() === today.getTime();
  });

  const habitSummaries = habits.map((habit) => {
    const target = calculateWeeklyTarget(habit.frequencyType, habit.targetCount);
    const completion = calculateWeeklyCompletion(habit.logs, target);
    const streak = calculateStreak(habit.logs);
    const todayLog = habit.logs.find((log) => {
      const logDate = new Date(log.date);
      logDate.setHours(0, 0, 0, 0);
      return logDate.getTime() === today.getTime();
    });
    return {
      id: habit.id,
      title: habit.title,
      target,
      completion,
      streak,
      todayCompleted: todayLog?.completed ?? false
    };
  });

  const goalProgress = goals.map((goal) => ({
    id: goal.id,
    title: goal.title,
    status: goal.status
  }));

  return NextResponse.json({
    todayPlans,
    habitSummaries,
    goalProgress
  });
}
