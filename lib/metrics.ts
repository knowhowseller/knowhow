import { HabitFrequencyType, HabitLog } from "@prisma/client";
import { startOfUtcDay } from "./date";

export function calculateWeeklyTarget(frequencyType: HabitFrequencyType, targetCount: number) {
  return frequencyType === "DAILY" ? 7 : Math.min(Math.max(targetCount, 1), 7);
}

export function calculateWeeklyCompletion(logs: HabitLog[], target: number) {
  const completedCount = logs.filter((log) => log.completed).length;
  const rate = target === 0 ? 0 : Math.round((completedCount / target) * 100);
  return { completedCount, rate };
}

export function calculateStreak(logs: HabitLog[]) {
  const sorted = [...logs].sort((a, b) => b.date.getTime() - a.date.getTime());
  let streak = 0;
  let currentDate = startOfUtcDay(new Date());

  for (const log of sorted) {
    const logDate = startOfUtcDay(new Date(log.date));

    if (log.completed && logDate.getTime() === currentDate.getTime()) {
      streak += 1;
      currentDate.setUTCDate(currentDate.getUTCDate() - 1);
    } else if (logDate.getTime() < currentDate.getTime()) {
      break;
    }
  }

  return streak;
}

export function calculateWeeklyAggregate(
  habits: { logs: HabitLog[]; frequencyType: HabitFrequencyType; targetCount: number }[]
) {
  const totals = habits.reduce(
    (acc, habit) => {
      const target = calculateWeeklyTarget(habit.frequencyType, habit.targetCount);
      const completion = calculateWeeklyCompletion(habit.logs, target);
      return {
        target: acc.target + target,
        completed: acc.completed + completion.completedCount
      };
    },
    { target: 0, completed: 0 }
  );
  const rate = totals.target === 0 ? 0 : Math.round((totals.completed / totals.target) * 100);
  return { ...totals, rate };
}
