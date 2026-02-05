import { HabitFrequencyType, HabitLog } from "@prisma/client";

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
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  for (const log of sorted) {
    const logDate = new Date(log.date);
    logDate.setHours(0, 0, 0, 0);

    if (log.completed && logDate.getTime() === currentDate.getTime()) {
      streak += 1;
      currentDate.setDate(currentDate.getDate() - 1);
    } else if (logDate.getTime() < currentDate.getTime()) {
      break;
    }
  }

  return streak;
}
