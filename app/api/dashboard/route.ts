import { prisma } from "../../../lib/prisma";
import { requireUser } from "../../../lib/session";
import {
  calculateWeeklyAggregate,
  calculateWeeklyCompletion,
  calculateWeeklyTarget,
  calculateStreak
} from "../../../lib/metrics";
import { endOfWeekUTC, startOfUtcDay, startOfWeekUTC } from "../../../lib/date";
import { jsonError, jsonSuccess } from "../../../lib/api";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return jsonError(401, "UNAUTHORIZED");
  }

  const today = startOfUtcDay(new Date());
  const weekStart = startOfWeekUTC(new Date());
  const weekEnd = endOfWeekUTC(new Date());
  const monthStart = startOfUtcDay(new Date());
  monthStart.setUTCDate(monthStart.getUTCDate() - 28);

  const [habits, plans, goals] = await Promise.all([
    prisma.habit.findMany({
      where: { userId: user.id },
      include: {
        logs: {
          where: {
            date: { gte: monthStart }
          }
        }
      }
    }),
    prisma.plan.findMany({
      where: {
        userId: user.id,
        type: { in: ["WEEK", "DAY"] },
        dueDate: { gte: weekStart, lt: weekEnd }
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
    const weeklyLogs = habit.logs.filter((log) => log.date >= weekStart && log.date < weekEnd);
    const target = calculateWeeklyTarget(habit.frequencyType, habit.targetCount);
    const completion = calculateWeeklyCompletion(weeklyLogs, target);
    const streak = calculateStreak(habit.logs);
    const todayLog = weeklyLogs.find((log) => startOfUtcDay(log.date).getTime() === today.getTime());
    return {
      id: habit.id,
      title: habit.title,
      target,
      completion,
      streak,
      todayCompleted: todayLog?.completed ?? false
    });
  });

  const goalProgress = goals.map((goal) => ({
    id: goal.id,
    title: goal.title,
    status: goal.status
  }));

  const weeklyAggregate = calculateWeeklyAggregate(
    habits.map((habit) => ({
      logs: habit.logs.filter((log) => log.date >= weekStart && log.date < weekEnd),
      frequencyType: habit.frequencyType,
      targetCount: habit.targetCount
    }))
  );

  const monthlyAggregate = calculateWeeklyAggregate(
    habits.map((habit) => ({
      logs: habit.logs.filter((log) => log.date >= monthStart),
      frequencyType: habit.frequencyType,
      targetCount: habit.targetCount
    }))
  );

  return jsonSuccess({
    todayPlans,
    habitSummaries,
    goalProgress,
    weeklyAggregate,
    monthlyAggregate
  });
}
